import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { setCredentials, clearCredentials } from '../store/slices/authSlice.js';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: '/api',
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = getState()?.auth?.accessToken;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    headers.set('x-requested-with', 'MeridianClient');
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  const urlStr = typeof args === 'string' ? args : args?.url || '';
  if (result?.error?.status === 401 && !urlStr.startsWith('/auth/')) {
    const refreshResult = await rawBaseQuery({ url: '/auth/refresh', method: 'POST' }, api, extraOptions);
    if (refreshResult?.data?.data?.accessToken) {
      api.dispatch(setCredentials(refreshResult.data.data));
      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      api.dispatch(clearCredentials());
    }
  }
  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Post',
    'Category',
    'Tag',
    'Comment',
    'Media',
    'User',
    'Settings',
    'Analytics',
    'Newsletter',
    'Bookmark',
    'Like',
    'Inquiry',
  ],
  endpoints: (builder) => ({
    // Auth
    getSetupStatus: builder.query({
      query: () => '/auth/setup-status',
      transformResponse: (res) => res.data,
    }),
    claimAdmin: builder.mutation({
      query: (body) => ({ url: '/auth/claim-admin', method: 'POST', body }),
      transformResponse: (res) => res.data,
    }),
    login: builder.mutation({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      transformResponse: (res) => res.data,
    }),
    register: builder.mutation({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      transformResponse: (res) => res.data,
    }),
    logout: builder.mutation({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),

    // Posts
    getPosts: builder.query({
      query: (params = {}) => {
        const sp = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
        });
        const qs = sp.toString();
        return `/posts${qs ? `?${qs}` : ''}`;
      },
      transformResponse: (res) => res.data,
      providesTags: (result) =>
        result?.items
          ? [
              ...result.items.map((p) => ({ type: 'Post', id: p._id })),
              { type: 'Post', id: 'LIST' },
            ]
          : [{ type: 'Post', id: 'LIST' }],
    }),
    getPostDetail: builder.query({
      query: ({ slug, trackView = true }) => `/posts/${encodeURIComponent(slug)}?trackView=${trackView}`,
      transformResponse: (res) => res.data,
      providesTags: (_res, _err, arg) => [{ type: 'Post', id: arg.slug }],
    }),
    createPost: builder.mutation({
      query: (body) => ({ url: '/posts', method: 'POST', body }),
      transformResponse: (res) => res.data,
      invalidatesTags: [{ type: 'Post', id: 'LIST' }, 'Analytics', 'Category'],
    }),
    updatePost: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/posts/${id}`, method: 'PATCH', body }),
      transformResponse: (res) => res.data,
      invalidatesTags: (_r, _e, arg) => [
        { type: 'Post', id: arg.id },
        { type: 'Post', id: 'LIST' },
        'Analytics',
        'Category',
      ],
    }),
    deletePost: builder.mutation({
      query: (id) => ({ url: `/posts/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Post', id: 'LIST' }, 'Analytics', 'Category'],
    }),

    // Categories
    getCategories: builder.query({
      query: () => '/categories',
      transformResponse: (res) => res.data,
      providesTags: ['Category'],
    }),
    createCategory: builder.mutation({
      query: (body) => ({ url: '/categories', method: 'POST', body }),
      invalidatesTags: ['Category'],
    }),
    updateCategory: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/categories/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Category'],
    }),
    deleteCategory: builder.mutation({
      query: (id) => ({ url: `/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Category', { type: 'Post', id: 'LIST' }],
    }),

    // Tags
    getTags: builder.query({
      query: () => '/tags',
      transformResponse: (res) => res.data,
      providesTags: ['Tag'],
    }),
    createTag: builder.mutation({
      query: (body) => ({ url: '/tags', method: 'POST', body }),
      invalidatesTags: ['Tag'],
    }),
    deleteTag: builder.mutation({
      query: (id) => ({ url: `/tags/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Tag'],
    }),

    // Comments
    getComments: builder.query({
      query: (params = {}) => {
        const sp = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
        });
        const qs = sp.toString();
        return `/comments${qs ? `?${qs}` : ''}`;
      },
      transformResponse: (res) => res.data,
      providesTags: ['Comment'],
    }),
    createComment: builder.mutation({
      query: (body) => ({ url: '/comments', method: 'POST', body }),
      transformResponse: (res) => res.data,
      invalidatesTags: ['Comment', 'Analytics', { type: 'Post', id: 'LIST' }],
    }),
    updateCommentStatus: builder.mutation({
      query: ({ id, status }) => ({ url: `/comments/${id}`, method: 'PATCH', body: { status } }),
      invalidatesTags: ['Comment', 'Analytics'],
    }),
    deleteComment: builder.mutation({
      query: (id) => ({ url: `/comments/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Comment', 'Analytics'],
    }),

    // Media
    getMedia: builder.query({
      query: (params = {}) => {
        const sp = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
        });
        const qs = sp.toString();
        return `/media${qs ? `?${qs}` : ''}`;
      },
      transformResponse: (res) => res.data,
      providesTags: ['Media'],
    }),
    uploadMedia: builder.mutation({
      query: (formData) => ({
        url: '/media/upload',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: ['Media', 'Analytics'],
    }),
    updateMedia: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/media/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Media'],
    }),
    deleteMedia: builder.mutation({
      query: (id) => ({ url: `/media/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Media', 'Analytics'],
    }),

    // Likes & Bookmarks
    getLikeStatus: builder.query({
      query: ({ postId, visitorKey }) => `/likes?postId=${postId}&visitorKey=${encodeURIComponent(visitorKey || '')}`,
      transformResponse: (res) => res.data,
      providesTags: (_r, _e, arg) => [{ type: 'Like', id: arg.postId }],
    }),
    toggleLike: builder.mutation({
      query: (body) => ({ url: '/likes/toggle', method: 'POST', body }),
      transformResponse: (res) => res.data,
      invalidatesTags: (_r, _e, arg) => [{ type: 'Like', id: arg.postId }, { type: 'Post', id: 'LIST' }],
    }),
    getBookmarks: builder.query({
      query: (visitorKey) => `/bookmarks?visitorKey=${encodeURIComponent(visitorKey || '')}`,
      transformResponse: (res) => res.data,
      providesTags: ['Bookmark'],
    }),
    toggleBookmark: builder.mutation({
      query: (body) => ({ url: '/bookmarks/toggle', method: 'POST', body }),
      transformResponse: (res) => res.data,
      invalidatesTags: ['Bookmark', { type: 'Post', id: 'LIST' }],
    }),

    // Newsletter
    subscribeNewsletter: builder.mutation({
      query: (body) => ({ url: '/newsletter/subscribe', method: 'POST', body }),
      transformResponse: (res) => res.data,
      invalidatesTags: ['Newsletter', 'Analytics'],
    }),
    getSubscribers: builder.query({
      query: () => '/newsletter',
      transformResponse: (res) => res.data,
      providesTags: ['Newsletter'],
    }),
    deleteSubscriber: builder.mutation({
      query: (id) => ({ url: `/newsletter/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Newsletter', 'Analytics'],
    }),

    // Analytics
    getAnalytics: builder.query({
      query: () => '/analytics',
      transformResponse: (res) => res.data,
      providesTags: ['Analytics'],
    }),

    // Settings & Contact
    getSettings: builder.query({
      query: () => '/settings',
      transformResponse: (res) => res.data,
      providesTags: ['Settings'],
    }),
    updateSettings: builder.mutation({
      query: (body) => ({ url: '/settings', method: 'PATCH', body }),
      transformResponse: (res) => res.data,
      invalidatesTags: ['Settings'],
    }),
    submitContact: builder.mutation({
      query: (body) => ({ url: '/settings/contact', method: 'POST', body }),
      transformResponse: (res) => res.data,
      invalidatesTags: ['Inquiry', 'Analytics'],
    }),
    getInquiries: builder.query({
      query: () => '/settings/inquiries',
      transformResponse: (res) => res.data,
      providesTags: ['Inquiry'],
    }),

    // Users
    getUsers: builder.query({
      query: (params = {}) => {
        const sp = new URLSearchParams();
        if (params.search) sp.set('search', params.search);
        const qs = sp.toString();
        return `/users${qs ? `?${qs}` : ''}`;
      },
      transformResponse: (res) => res.data,
      providesTags: ['User'],
    }),
    updateUser: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/users/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['User'],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({ url: `/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['User', 'Analytics'],
    }),
  }),
});

export const {
  useGetSetupStatusQuery,
  useClaimAdminMutation,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetPostsQuery,
  useGetPostDetailQuery,
  useCreatePostMutation,
  useUpdatePostMutation,
  useDeletePostMutation,
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetTagsQuery,
  useCreateTagMutation,
  useDeleteTagMutation,
  useGetCommentsQuery,
  useCreateCommentMutation,
  useUpdateCommentStatusMutation,
  useDeleteCommentMutation,
  useGetMediaQuery,
  useUploadMediaMutation,
  useUpdateMediaMutation,
  useDeleteMediaMutation,
  useGetLikeStatusQuery,
  useToggleLikeMutation,
  useGetBookmarksQuery,
  useToggleBookmarkMutation,
  useSubscribeNewsletterMutation,
  useGetSubscribersQuery,
  useDeleteSubscriberMutation,
  useGetAnalyticsQuery,
  useGetSettingsQuery,
  useUpdateSettingsMutation,
  useSubmitContactMutation,
  useGetInquiriesQuery,
  useGetUsersQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
} = apiSlice;
