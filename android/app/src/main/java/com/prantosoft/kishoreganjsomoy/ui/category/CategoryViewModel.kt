package com.prantosoft.kishoreganjsomoy.ui.category

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.prantosoft.kishoreganjsomoy.data.model.NewsItem
import com.prantosoft.kishoreganjsomoy.data.repository.NewsRepository
import com.prantosoft.kishoreganjsomoy.data.repository.Result
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class CategoryUiState(
    val isLoading: Boolean = true,
    val news: List<NewsItem> = emptyList(),
    val categoryValue: String? = null,
    val categoryName: String = "",
    val error: String? = null,
)

@HiltViewModel
class CategoryViewModel @Inject constructor(
    private val repository: NewsRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(CategoryUiState())
    val state = _state.asStateFlow()

    fun load(categoryValue: String, categoryName: String) {
        if (_state.value.categoryValue == categoryValue && _state.value.news.isNotEmpty()) return
        viewModelScope.launch {
            _state.value = CategoryUiState(isLoading = true, categoryValue = categoryValue, categoryName = categoryName)
            when (val result = repository.getCategoryNews(categoryValue)) {
                is Result.Success -> _state.value = _state.value.copy(
                    isLoading = false,
                    news = result.data,
                )
                is Result.Error -> _state.value = _state.value.copy(
                    isLoading = false,
                    error = result.message,
                )
                else -> {}
            }
        }
    }

    fun loadByTag(tagName: String) {
        viewModelScope.launch {
            _state.value = CategoryUiState(isLoading = true, categoryName = "#$tagName")
            when (val result = repository.getTagNews(tagName)) {
                is Result.Success -> _state.value = _state.value.copy(
                    isLoading = false,
                    news = result.data,
                )
                is Result.Error -> _state.value = _state.value.copy(
                    isLoading = false,
                    error = result.message,
                )
                else -> {}
            }
        }
    }
}
