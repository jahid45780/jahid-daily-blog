import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { isMongoConfigured } from './env.js';
import { loadLocalStore, persistLocalStore } from './db.js';

const registry = globalThis.__meridianModelRegistry || (globalThis.__meridianModelRegistry = new Map());

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

function getValueByPath(obj, dotPath) {
  return dotPath.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);
}

function matchesCondition(doc, key, cond) {
  const val = getValueByPath(doc, key);

  if (cond !== null && typeof cond === 'object' && !Array.isArray(cond) && !(cond instanceof Date) && !(cond instanceof RegExp)) {
    if ('$in' in cond) {
      const list = cond.$in.map(String);
      if (Array.isArray(val)) return val.some((item) => list.includes(String(item?._id || item)));
      return list.includes(String(val?._id || val));
    }
    if ('$nin' in cond) {
      const list = cond.$nin.map(String);
      if (Array.isArray(val)) return !val.some((item) => list.includes(String(item?._id || item)));
      return !list.includes(String(val?._id || val));
    }
    if ('$ne' in cond) return String(val) !== String(cond.$ne);
    const toComparable = (v) => {
      if (v instanceof Date) return v.getTime();
      if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)) {
        const ms = Date.parse(v);
        if (!Number.isNaN(ms)) return ms;
      }
      return v;
    };
    if ('$gt' in cond) return val != null && toComparable(val) > toComparable(cond.$gt);
    if ('$gte' in cond) return val != null && toComparable(val) >= toComparable(cond.$gte);
    if ('$lt' in cond) return val != null && toComparable(val) < toComparable(cond.$lt);
    if ('$lte' in cond) return val != null && toComparable(val) <= toComparable(cond.$lte);
    if ('$regex' in cond) {
      const flags = cond.$options || 'i';
      const re = cond.$regex instanceof RegExp ? cond.$regex : new RegExp(cond.$regex, flags);
      return re.test(String(val || ''));
    }
    if ('$exists' in cond) {
      return cond.$exists ? val !== undefined : val === undefined;
    }
  }

  if (cond instanceof RegExp) {
    return cond.test(String(val || ''));
  }

  if (Array.isArray(val)) {
    return val.some((item) => String(item?._id || item) === String(cond));
  }

  if (val === undefined && cond === null) return true;
  if (typeof cond === 'boolean') return Boolean(val) === cond;
  return String(val) === String(cond);
}

function matchesFilter(doc, filter = {}) {
  if (!filter || Object.keys(filter).length === 0) return true;
  for (const [key, cond] of Object.entries(filter)) {
    if (key === '$or' && Array.isArray(cond)) {
      if (!cond.some((sub) => matchesFilter(doc, sub))) return false;
      continue;
    }
    if (key === '$and' && Array.isArray(cond)) {
      if (!cond.every((sub) => matchesFilter(doc, sub))) return false;
      continue;
    }
    if (!matchesCondition(doc, key, cond)) return false;
  }
  return true;
}

function applySelect(doc, selectStr) {
  if (!doc || !selectStr) return doc;
  const clone = { ...doc };
  const tokens = String(selectStr).trim().split(/\s+/);
  const excludes = tokens.filter((t) => t.startsWith('-')).map((t) => t.slice(1));
  const includes = tokens.filter((t) => !t.startsWith('-') && t.length > 0);
  if (excludes.length > 0) {
    for (const field of excludes) delete clone[field];
    return clone;
  }
  if (includes.length > 0) {
    const out = { _id: clone._id, id: clone._id };
    for (const field of includes) {
      if (field in clone) out[field] = clone[field];
    }
    return out;
  }
  return clone;
}

function resolveRefName(schema, pathKey) {
  const schemaPath = schema?.path?.(pathKey);
  if (schemaPath?.options?.ref) return schemaPath.options.ref;
  if (schemaPath?.caster?.options?.ref) return schemaPath.caster.options.ref;
  return null;
}

function applyPopulate(docs, schema, populateList) {
  if (!populateList || populateList.length === 0) return docs;
  const store = loadLocalStore();

  const populateOne = (doc) => {
    if (!doc) return doc;
    const out = { ...doc };
    for (const pop of populateList) {
      const pathKey = typeof pop === 'string' ? pop : pop.path;
      const selectStr = typeof pop === 'object' ? pop.select : undefined;
      const refName = resolveRefName(schema, pathKey);
      if (!refName) continue;
      const refEntry = registry.get(refName);
      const collectionName = refEntry?.collectionName || refName;
      const targetDocs = store[collectionName] || [];

      const rawVal = out[pathKey];
      if (Array.isArray(rawVal)) {
        out[pathKey] = rawVal
          .map((idVal) => {
            const idStr = String(idVal?._id || idVal);
            const found = targetDocs.find((d) => String(d._id) === idStr);
            return found ? applySelect(found, selectStr) : null;
          })
          .filter(Boolean);
      } else if (rawVal) {
        const idStr = String(rawVal?._id || rawVal);
        const found = targetDocs.find((d) => String(d._id) === idStr);
        out[pathKey] = found ? applySelect(found, selectStr) : null;
      }
    }
    return out;
  };

  return Array.isArray(docs) ? docs.map(populateOne) : populateOne(docs);
}

class LocalQuery {
  constructor(collectionName, schema, filter = {}, isSingle = false) {
    this.collectionName = collectionName;
    this.schema = schema;
    this.filter = filter;
    this.isSingle = isSingle;
    this._sort = null;
    this._skip = 0;
    this._limit = 0;
    this._select = null;
    this._populates = [];
  }

  sort(sortSpec) {
    this._sort = sortSpec;
    return this;
  }

  skip(n) {
    this._skip = Number(n) || 0;
    return this;
  }

  limit(n) {
    this._limit = Number(n) || 0;
    return this;
  }

  select(str) {
    this._select = str;
    return this;
  }

  populate(pathOrObj, selectStr) {
    if (Array.isArray(pathOrObj)) {
      this._populates.push(...pathOrObj);
    } else if (typeof pathOrObj === 'string') {
      this._populates.push(selectStr ? { path: pathOrObj, select: selectStr } : { path: pathOrObj });
    } else if (pathOrObj && typeof pathOrObj === 'object') {
      this._populates.push(pathOrObj);
    }
    return this;
  }

  lean() {
    return this;
  }

  async exec() {
    const store = loadLocalStore();
    const list = store[this.collectionName] || [];
    let results = list.filter((doc) => matchesFilter(doc, this.filter)).map((d) => ({ ...d, id: d._id }));

    if (this._sort) {
      const entries =
        typeof this._sort === 'string'
          ? this._sort.split(/\s+/).filter(Boolean).map((k) => (k.startsWith('-') ? [k.slice(1), -1] : [k, 1]))
          : Object.entries(this._sort);

      results.sort((a, b) => {
        for (const [field, dir] of entries) {
          const av = getValueByPath(a, field);
          const bv = getValueByPath(b, field);
          if (av === bv) continue;
          if (av == null) return 1;
          if (bv == null) return -1;
          const cmp = av < bv ? -1 : 1;
          return cmp * (dir === -1 || dir === 'desc' ? -1 : 1);
        }
        return 0;
      });
    }

    if (this.isSingle) {
      let item = results[0] || null;
      if (item && this._select) item = applySelect(item, this._select);
      if (item && this._populates.length) item = applyPopulate(item, this.schema, this._populates);
      return item;
    }

    if (this._skip > 0) results = results.slice(this._skip);
    if (this._limit > 0) results = results.slice(0, this._limit);
    if (this._select) results = results.map((d) => applySelect(d, this._select));
    if (this._populates.length) results = applyPopulate(results, this.schema, this._populates);
    return results;
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

function applyDefaults(schema, data) {
  const result = { ...data };
  if (schema?.paths) {
    for (const [key, schemaType] of Object.entries(schema.paths)) {
      if (key === '_id' || key === '__v') continue;
      if (result[key] === undefined && schemaType?.defaultValue !== undefined) {
        result[key] =
          typeof schemaType.defaultValue === 'function'
            ? schemaType.defaultValue()
            : structuredClone(schemaType.defaultValue);
      }
    }
  }
  return result;
}

function applyUpdateOps(doc, update) {
  const next = { ...doc };
  for (const [key, val] of Object.entries(update || {})) {
    if (key === '$set') {
      Object.assign(next, val);
    } else if (key === '$inc') {
      for (const [incKey, incVal] of Object.entries(val)) {
        next[incKey] = (Number(next[incKey]) || 0) + Number(incVal);
      }
    } else if (key === '$push') {
      for (const [pushKey, pushVal] of Object.entries(val)) {
        const arr = Array.isArray(next[pushKey]) ? [...next[pushKey]] : [];
        arr.push(pushVal);
        next[pushKey] = arr;
      }
    } else if (key === '$pull') {
      for (const [pullKey, pullVal] of Object.entries(val)) {
        const arr = Array.isArray(next[pullKey]) ? next[pullKey] : [];
        next[pullKey] = arr.filter((item) => String(item) !== String(pullVal));
      }
    } else if (!key.startsWith('$')) {
      next[key] = val;
    }
  }
  next.updatedAt = new Date().toISOString();
  return next;
}

export function createModel(name, schema) {
  const mongooseModel = mongoose.models[name] || mongoose.model(name, schema);
  const collectionName = mongooseModel.collection?.name || `${name.toLowerCase()}s`;
  registry.set(name, { schema, collectionName });

  const localAdapter = {
    modelName: name,
    collectionName,
    find(filter = {}) {
      return new LocalQuery(collectionName, schema, filter, false);
    },
    findOne(filter = {}) {
      return new LocalQuery(collectionName, schema, filter, true);
    },
    findById(id) {
      if (!id) return new LocalQuery(collectionName, schema, { _id: '__none__' }, true);
      return new LocalQuery(collectionName, schema, { _id: String(id) }, true);
    },
    async create(payload) {
      const store = loadLocalStore();
      if (!store[collectionName]) store[collectionName] = [];
      const items = Array.isArray(payload) ? payload : [payload];
      const created = items.map((item) => {
        const now = new Date().toISOString();
        const withDefaults = applyDefaults(schema, item);
        const doc = {
          ...withDefaults,
          _id: item._id ? String(item._id) : generateId(),
          createdAt: item.createdAt || now,
          updatedAt: item.updatedAt || now,
        };
        doc.id = doc._id;
        store[collectionName].push(doc);
        return { ...doc };
      });
      persistLocalStore();
      return Array.isArray(payload) ? created : created[0];
    },
    async findByIdAndUpdate(id, update, options = {}) {
      const store = loadLocalStore();
      const list = store[collectionName] || [];
      const idx = list.findIndex((d) => String(d._id) === String(id));
      if (idx === -1) return null;
      const updated = applyUpdateOps(list[idx], update);
      updated.id = updated._id;
      list[idx] = updated;
      persistLocalStore();
      return options?.new !== false ? { ...updated } : { ...list[idx] };
    },
    async findOneAndUpdate(filter, update, options = {}) {
      const store = loadLocalStore();
      if (!store[collectionName]) store[collectionName] = [];
      const list = store[collectionName];
      const idx = list.findIndex((d) => matchesFilter(d, filter));
      if (idx === -1) {
        if (options?.upsert) {
          const now = new Date().toISOString();
          const base = applyDefaults(schema, { ...filter });
          const doc = applyUpdateOps({ ...base, _id: generateId(), createdAt: now }, update);
          doc.id = doc._id;
          list.push(doc);
          persistLocalStore();
          return { ...doc };
        }
        return null;
      }
      const updated = applyUpdateOps(list[idx], update);
      updated.id = updated._id;
      list[idx] = updated;
      persistLocalStore();
      return { ...updated };
    },
    async findByIdAndDelete(id) {
      const store = loadLocalStore();
      const list = store[collectionName] || [];
      const idx = list.findIndex((d) => String(d._id) === String(id));
      if (idx === -1) return null;
      const [removed] = list.splice(idx, 1);
      persistLocalStore();
      return removed;
    },
    async deleteOne(filter) {
      const store = loadLocalStore();
      const list = store[collectionName] || [];
      const idx = list.findIndex((d) => matchesFilter(d, filter));
      if (idx === -1) return { deletedCount: 0 };
      list.splice(idx, 1);
      persistLocalStore();
      return { deletedCount: 1 };
    },
    async deleteMany(filter = {}) {
      const store = loadLocalStore();
      const list = store[collectionName] || [];
      const before = list.length;
      store[collectionName] = list.filter((d) => !matchesFilter(d, filter));
      persistLocalStore();
      return { deletedCount: before - store[collectionName].length };
    },
    async updateMany(filter = {}, update = {}) {
      const store = loadLocalStore();
      const list = store[collectionName] || [];
      let modifiedCount = 0;
      store[collectionName] = list.map((d) => {
        if (matchesFilter(d, filter)) {
          modifiedCount++;
          return applyUpdateOps(d, update);
        }
        return d;
      });
      persistLocalStore();
      return { modifiedCount };
    },
    async countDocuments(filter = {}) {
      const store = loadLocalStore();
      const list = store[collectionName] || [];
      return list.filter((d) => matchesFilter(d, filter)).length;
    },
    async aggregate(pipeline = []) {
      const store = loadLocalStore();
      let docs = [...(store[collectionName] || [])];
      for (const stage of pipeline) {
        if (stage.$match) {
          docs = docs.filter((d) => matchesFilter(d, stage.$match));
        } else if (stage.$group) {
          const { _id: groupKey, ...accSpecs } = stage.$group;
          const groups = new Map();
          for (const d of docs) {
            const keyVal =
              groupKey === null
                ? '__all__'
                : typeof groupKey === 'string' && groupKey.startsWith('$')
                ? getValueByPath(d, groupKey.slice(1))
                : groupKey;
            const k = String(keyVal);
            if (!groups.has(k)) groups.set(k, { _id: keyVal, __rows: [] });
            groups.get(k).__rows.push(d);
          }
          docs = Array.from(groups.values()).map((g) => {
            const row = { _id: g._id };
            for (const [outField, op] of Object.entries(accSpecs)) {
              if (op.$sum !== undefined) {
                if (op.$sum === 1) {
                  row[outField] = g.__rows.length;
                } else if (typeof op.$sum === 'string' && op.$sum.startsWith('$')) {
                  const field = op.$sum.slice(1);
                  row[outField] = g.__rows.reduce((s, r) => s + (Number(getValueByPath(r, field)) || 0), 0);
                }
              }
            }
            return row;
          });
        }
      }
      return docs;
    },
  };

  return new Proxy(mongooseModel, {
    get(target, prop) {
      if (isMongoConfigured()) {
        const val = target[prop];
        return typeof val === 'function' ? val.bind(target) : val;
      }
      if (prop in localAdapter) {
        const val = localAdapter[prop];
        return typeof val === 'function' ? val.bind(localAdapter) : val;
      }
      return target[prop];
    },
  });
}
