package com.prantosoft.kishoreganjsomoy.ui.reporter

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.prantosoft.kishoreganjsomoy.data.model.*
import com.prantosoft.kishoreganjsomoy.data.repository.NewsRepository
import com.prantosoft.kishoreganjsomoy.data.repository.Result
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import okhttp3.MultipartBody
import javax.inject.Inject

data class ReporterUiState(
    val isLoading: Boolean = true,
    val news: List<NewsItem> = emptyList(),
    val categories: List<Category> = emptyList(),
    val error: String? = null,
    val saveSuccess: Boolean = false,
    val isSaving: Boolean = false,
    val isUploading: Boolean = false,
    val uploadedImagePath: String? = null,
)

@HiltViewModel
class ReporterViewModel @Inject constructor(
    private val repository: NewsRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(ReporterUiState())
    val state = _state.asStateFlow()

    fun loadDashboard(token: String?, username: String?) {
        if (token == null || username == null) return
        viewModelScope.launch {
            _state.value = _state.value.copy(isLoading = true, error = null)
            val newsResult = repository.getMyNews(token)
            val catResult = repository.getAdminCategories()
            _state.value = _state.value.copy(
                isLoading = false,
                news = if (newsResult is Result.Success) newsResult.data else emptyList(),
                categories = if (catResult is Result.Success) catResult.data else emptyList(),
                error = if (newsResult is Result.Error) newsResult.message else null,
            )
        }
    }

    fun uploadImage(token: String, part: MultipartBody.Part) {
        viewModelScope.launch {
            _state.value = _state.value.copy(isUploading = true, error = null)
            when (val result = repository.uploadImage(token, part)) {
                is Result.Success -> {
                    _state.value = _state.value.copy(
                        isUploading = false,
                        uploadedImagePath = result.data.fileUrl
                    )
                }
                is Result.Error -> {
                    _state.value = _state.value.copy(
                        isUploading = false,
                        error = "ছবি আপলোড ব্যর্থ হয়েছে"
                    )
                }
                else -> {}
            }
        }
    }

    fun createNews(token: String, request: NewsFormRequest, onDone: () -> Unit) {
        viewModelScope.launch {
            _state.value = _state.value.copy(isSaving = true, error = null)
            val result = repository.createNews(token, request)
            _state.value = _state.value.copy(
                isSaving = false,
                saveSuccess = result is Result.Success,
                error = if (result is Result.Error) result.message else null,
            )
            if (result is Result.Success) onDone()
        }
    }

    fun deleteNews(token: String, id: Long) {
        viewModelScope.launch {
            repository.deleteNews(token, id)
            val current = _state.value.news.filter { it.id != id }
            _state.value = _state.value.copy(news = current)
        }
    }
}
