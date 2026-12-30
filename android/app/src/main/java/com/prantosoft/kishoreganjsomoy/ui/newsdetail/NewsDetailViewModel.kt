package com.prantosoft.kishoreganjsomoy.ui.newsdetail

import android.content.Context
import android.content.Intent
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.prantosoft.kishoreganjsomoy.data.model.*
import com.prantosoft.kishoreganjsomoy.data.repository.NewsRepository
import com.prantosoft.kishoreganjsomoy.data.repository.Result
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class NewsDetailUiState(
    val isLoading: Boolean = true,
    val news: NewsItem? = null,
    val comments: List<Comment> = emptyList(),
    val error: String? = null,
    val commentSubmitting: Boolean = false,
    val commentSuccess: Boolean = false,
    val reactionLoading: Boolean = false,
    val userReaction: String? = null,
)

@HiltViewModel
class NewsDetailViewModel @Inject constructor(
    private val repository: NewsRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(NewsDetailUiState())
    val state = _state.asStateFlow()

    fun load(slug: String) {
        viewModelScope.launch {
            _state.value = NewsDetailUiState(isLoading = true)
            val result = repository.getNewsBySlug(slug)
            if (result is Result.Success) {
                _state.value = _state.value.copy(
                    isLoading = false,
                    news = result.data,
                )
                repository.incrementView(result.data.id)
                loadComments(result.data.id)
            } else {
                _state.value = _state.value.copy(
                    isLoading = false,
                    error = "সংবাদ লোড করতে সমস্যা হয়েছে",
                )
            }
        }
    }

    private fun loadComments(newsId: Long) {
        viewModelScope.launch {
            val result = repository.getComments(newsId)
            if (result is Result.Success) {
                _state.value = _state.value.copy(comments = result.data)
            }
        }
    }

    fun submitComment(author: String, content: String) {
        val newsId = _state.value.news?.id ?: return
        viewModelScope.launch {
            _state.value = _state.value.copy(commentSubmitting = true)
            val result = repository.postComment(newsId, author, content)
            _state.value = _state.value.copy(
                commentSubmitting = false,
                commentSuccess = result is Result.Success,
            )
            if (result is Result.Success) {
                loadComments(newsId)
            }
        }
    }

    fun react(type: String) {
        val newsId = _state.value.news?.id ?: return
        viewModelScope.launch {
            _state.value = _state.value.copy(reactionLoading = true)
            val result = repository.reactToNews(newsId, type)
            if (result is Result.Success) {
                val current = _state.value.news ?: return@launch
                _state.value = _state.value.copy(
                    reactionLoading = false,
                    userReaction = type,
                    news = current.copy(
                        likeCount = result.data.likeCount,
                        dislikeCount = result.data.dislikeCount,
                    ),
                )
            } else {
                _state.value = _state.value.copy(reactionLoading = false)
            }
        }
    }

    fun shareArticle(context: Context, news: NewsItem) {
        val shareText = "${news.title}\n\n${news.subtitle ?: ""}\n\nhttps://kishoregonjsomoy.com/news/${news.slug}"
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, shareText)
        }
        context.startActivity(Intent.createChooser(intent, "শেয়ার করুন"))
    }
}
