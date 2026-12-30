package com.prantosoft.kishoreganjsomoy.data.api

import com.prantosoft.kishoreganjsomoy.data.model.*
import okhttp3.MultipartBody
import retrofit2.Response
import retrofit2.http.*

interface NewsPortalApi {

    // ── Public News ───────────────────────────────────────────────
    @GET("api/public/news")
    suspend fun getAllNews(): Response<List<NewsItem>>

    @GET("api/public/news/{slug}")
    suspend fun getNewsBySlug(@Path("slug") slug: String): Response<NewsItem>

    @GET("api/public/news/search")
    suspend fun searchNews(@Query("q") query: String): Response<List<NewsItem>>

    // Backend accepts both POST and PATCH for this endpoint.
    @PATCH("api/public/news/{id}/view")
    suspend fun incrementView(@Path("id") id: Long): Response<Unit>

    @POST("api/public/news/{id}/reaction")
    suspend fun reactToNews(
        @Path("id") id: Long,
        @Body request: ReactionRequest,
    ): Response<ReactionResponse>

    @GET("api/public/news/{id}/comments")
    suspend fun getComments(@Path("id") id: Long): Response<List<Comment>>

    @POST("api/public/news/{id}/comments")
    suspend fun postComment(
        @Path("id") id: Long,
        @Body request: CommentRequest,
    ): Response<Comment>

    // ── Categories ────────────────────────────────────────────────
    @GET("api/public/categories/active")
    suspend fun getActiveCategories(): Response<List<Category>>

    // Backend accepts either a numeric category id or a slug/name in this
    // single path segment (see NewsService.resolvePublicCategory).
    @GET("api/public/categories/{value}/news")
    suspend fun getCategoryNews(@Path("value") value: String): Response<List<NewsItem>>

    // ── Tags ──────────────────────────────────────────────────────
    @GET("api/public/tags/{name}/news")
    suspend fun getTagNews(@Path("name") name: String): Response<List<NewsItem>>

    // ── Journalists / Users ────────────────────────────────────────
    @GET("api/public/journalists")
    suspend fun getUsers(): Response<List<TeamMember>>

    @GET("api/public/journalists/{username}")
    suspend fun getJournalistProfile(@Path("username") username: String): Response<TeamMember>

    @GET("api/public/journalists/{username}/articles")
    suspend fun getJournalistNews(@Path("username") username: String): Response<List<NewsItem>>

    // ── Site Settings ─────────────────────────────────────────────
    @GET("api/public/site-settings")
    suspend fun getSiteSettings(): Response<SiteSettings>

    // ── Auth ──────────────────────────────────────────────────────
    @POST("api/auth/login")
    suspend fun login(@Body request: LoginRequest): Response<LoginResponse>

    // ── Reporter / Admin (requires JWT) ───────────────────────────
    @GET("api/news/my")
    suspend fun getMyNews(@Header("Authorization") token: String): Response<List<NewsItem>>

    @POST("api/news")
    suspend fun createNews(
        @Header("Authorization") token: String,
        @Body request: NewsFormRequest,
    ): Response<NewsItem>

    @PUT("api/news/{id}")
    suspend fun updateNews(
        @Header("Authorization") token: String,
        @Path("id") id: Long,
        @Body request: NewsFormRequest,
    ): Response<NewsItem>

    @DELETE("api/news/{id}")
    suspend fun deleteNews(
        @Header("Authorization") token: String,
        @Path("id") id: Long,
    ): Response<Unit>

    @Multipart
    @POST("api/media/upload")
    suspend fun uploadImage(
        @Header("Authorization") token: String,
        @Part image: MultipartBody.Part
    ): Response<ImageUploadResponse>
}
