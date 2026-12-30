package com.prantosoft.kishoreganjsomoy.ui.search

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.prantosoft.kishoreganjsomoy.data.model.NewsItem
import com.prantosoft.kishoreganjsomoy.data.repository.NewsRepository
import com.prantosoft.kishoreganjsomoy.data.repository.Result
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject
import kotlin.time.Duration.Companion.milliseconds

@HiltViewModel
class SearchViewModel @Inject constructor(
    private val repository: NewsRepository,
) : ViewModel() {
    val query = MutableStateFlow("")
    val results = MutableStateFlow<List<NewsItem>>(emptyList())
    val isLoading = MutableStateFlow(false)
    val error = MutableStateFlow<String?>(null)

    init {
        viewModelScope.launch {
            @OptIn(FlowPreview::class)
            query
                .debounce(400.milliseconds)
                .filter { it.length >= 2 }
                .distinctUntilChanged()
                .collect { q -> search(q) }
        }
    }

    private suspend fun search(q: String) {
        isLoading.value = true
        error.value = null
        when (val result = repository.searchNews(q)) {
            is Result.Success -> results.value = result.data
            is Result.Error -> error.value = result.message
            else -> {}
        }
        isLoading.value = false
    }
}
