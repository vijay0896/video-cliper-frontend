/**
 * @file src/api/aiReelsApi.js
 * @description RTK Query endpoints for Gemini AI Script-to-Reels generation.
 */
import { baseApi } from './baseApi.js';

export const aiReelsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAiReelsPresets: builder.query({
      query: () => '/api/ai-reels/presets',
    }),
    generateAiScript: builder.mutation({
      query: (body) => ({
        url: '/api/ai-reels/script',
        method: 'POST',
        body,
      }),
    }),
    createAiStoryboard: builder.mutation({
      query: (body) => ({
        url: '/api/ai-reels/storyboard',
        method: 'POST',
        body,
      }),
    }),
    generateAiReel: builder.mutation({
      query: (body) => ({
        url: '/api/ai-reels/generate',
        method: 'POST',
        body,
      }),
    }),
    getAiReelStatus: builder.query({
      query: (jobId) => `/api/ai-reels/status/${jobId}`,
    }),
  }),
});

export const {
  useGetAiReelsPresetsQuery,
  useGenerateAiScriptMutation,
  useCreateAiStoryboardMutation,
  useGenerateAiReelMutation,
  useLazyGetAiReelStatusQuery,
} = aiReelsApi;
