package com.prantosoft.kishoreganjsomoy.ui.home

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

data class HomeUiState(
    val isLoading: Boolean = true,
    val featuredNews: List<NewsItem> = emptyList(),
    val latestNews: List<NewsItem> = emptyList(),
    val breakingNews: List<BreakingNews> = emptyList(),
    val categories: List<Category> = emptyList(),
    val error: String? = null,
)

@HiltViewModel
class HomeViewModel @Inject constructor(
    private val repository: NewsRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(HomeUiState())
    val state = _state.asStateFlow()

    init {
        load()
    }

    fun load() {
        viewModelScope.launch {
            _state.value = _state.value.copy(isLoading = true)

            val newsResult = repository.getAllNews()
            val categoriesResult = repository.getActiveCategories()
            
            // Breaking news handled via fallback in repository or here
            val breakingResult = repository.getBreakingNews()

            val news = (newsResult as? Result.Success)?.data ?: emptyList()
            val categories = (categoriesResult as? Result.Success)?.data ?: emptyList()
            val breaking = (breakingResult as? Result.Success)?.data ?: emptyList()

            val featured = news.filter { it.isFeatured }.take(5)
            val latest = news.sortedByDescending { it.publishDate ?: it.createdAt }.take(30)

            _state.value = HomeUiState(
                isLoading = false,
                featuredNews = featured,
                latestNews = latest,
                breakingNews = breaking,
                categories = categories,
                error = (newsResult as? Result.Error)?.message.takeIf { news.isEmpty() },
            )
        }
    }
}
