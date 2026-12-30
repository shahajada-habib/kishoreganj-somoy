package com.prantosoft.kishoreganjsomoy.data.repository

import com.prantosoft.kishoreganjsomoy.data.api.NewsPortalApi
import com.prantosoft.kishoreganjsomoy.data.model.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MultipartBody
import javax.inject.Inject
import javax.inject.Singleton

sealed class Result<out T> {
    data class Success<T>(val data: T) : Result<T>()
    data class Error(val message: String) : Result<Nothing>()
    object Loading : Result<Nothing>()
}

@Singleton
class NewsRepository @Inject constructor(
    private val api: NewsPortalApi,
    private val authStore: AuthStore,
) {
    private suspend fun <T> safeCall(call: suspend () -> retrofit2.Response<T>): Result<T> {
        return withContext(Dispatchers.IO) {
            try {
                val response = call()
                if (response.isSuccessful) {
                    val body = response.body()
                    if (body != null) Result.Success(body)
                    else Result.Error("Empty response")
                } else {
                    Result.Error("Error ${response.code()}: ${response.message()}")
                }
            } catch (e: Exception) {
                Result.Error(e.message ?: "Unknown error")
            }
        }
    }

    suspend fun getAllNews() = safeCall { api.getAllNews() }

    suspend fun getNewsBySlug(slug: String) = safeCall { api.getNewsBySlug(slug) }
    suspend fun searchNews(query: String) = safeCall { api.searchNews(query) }
    suspend fun incrementView(id: Long) = withContext(Dispatchers.IO) {
        try { api.incrementView(id) } catch (_: Exception) { }
    }
    suspend fun reactToNews(id: Long, type: String) = safeCall { api.reactToNews(id, ReactionRequest(type)) }
    suspend fun getComments(id: Long) = safeCall { api.getComments(id) }
    suspend fun postComment(id: Long, author: String, content: String) =
        safeCall { api.postComment(id, CommentRequest(author, content)) }

    suspend fun getActiveCategories() = safeCall { api.getActiveCategories() }

    // Accepts either a numeric category id or a slug/name - the backend
    // resolves either against the same public route.
    suspend fun getCategoryNews(categoryValue: String) = safeCall { api.getCategoryNews(categoryValue) }

    suspend fun getTagNews(name: String) = safeCall { api.getTagNews(name) }

    suspend fun getBreakingNews(): Result<List<BreakingNews>> {
        // Fallback policy: fetch via standard getAllNews and filter locally if dedicated endpoint fails
        val result = getAllNews()
        return if (result is Result.Success) {
            val breaking = result.data.filter { it.isBreaking }.map {
                BreakingNews(id = it.id, text = it.title, isActive = true)
            }
            Result.Success(breaking)
        } else {
            Result.Error("Failed to fetch breaking news")
        }
    }

    suspend fun getTeam() = safeCall { api.getUsers() }

    suspend fun getJournalistProfile(username: String) = safeCall { api.getJournalistProfile(username) }
    suspend fun getJournalistNews(username: String) = safeCall { api.getJournalistNews(username) }
    suspend fun getSiteSettings() = safeCall { api.getSiteSettings() }
    suspend fun login(username: String, password: String) = safeCall { api.login(LoginRequest(username, password)) }

    suspend fun getMyNews(token: String) = safeCall { api.getMyNews("Bearer $token") }

    suspend fun createNews(token: String, request: NewsFormRequest) = safeCall { api.createNews("Bearer $token", request) }
    suspend fun updateNews(token: String, id: Long, request: NewsFormRequest) = safeCall { api.updateNews("Bearer $token", id, request) }
    suspend fun deleteNews(token: String, id: Long) = safeCall { api.deleteNews("Bearer $token", id) }
    
    suspend fun getAdminCategories() = getActiveCategories()

    suspend fun uploadImage(token: String, image: MultipartBody.Part) = safeCall {
        api.uploadImage("Bearer $token", image)
    }
}
