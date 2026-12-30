package com.prantosoft.kishoreganjsomoy.ui.journalist

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.prantosoft.kishoreganjsomoy.data.model.NewsItem
import com.prantosoft.kishoreganjsomoy.data.model.TeamMember
import com.prantosoft.kishoreganjsomoy.data.repository.NewsRepository
import com.prantosoft.kishoreganjsomoy.data.repository.Result
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class JournalistListUiState(
    val isLoading: Boolean = true,
    val members: List<TeamMember> = emptyList(),
    val error: String? = null,
)

data class JournalistProfileUiState(
    val isLoading: Boolean = true,
    val member: TeamMember? = null,
    val news: List<NewsItem> = emptyList(),
    val error: String? = null,
)

@HiltViewModel
class JournalistViewModel @Inject constructor(
    private val repository: NewsRepository,
) : ViewModel() {

    private val _listState = MutableStateFlow(JournalistListUiState())
    val listState = _listState.asStateFlow()

    private val _profileState = MutableStateFlow(JournalistProfileUiState())
    val profileState = _profileState.asStateFlow()

    fun loadTeam() {
        viewModelScope.launch {
            _listState.value = JournalistListUiState(isLoading = true)
            when (val result = repository.getTeam()) {
                is Result.Success -> _listState.value = JournalistListUiState(
                    isLoading = false,
                    members = result.data,
                )
                is Result.Error -> _listState.value = JournalistListUiState(
                    isLoading = false,
                    error = result.message,
                )
                else -> {}
            }
        }
    }

    fun loadProfile(username: String) {
        viewModelScope.launch {
            _profileState.value = JournalistProfileUiState(isLoading = true)
            val profileResult = repository.getJournalistProfile(username)
            val newsResult = repository.getJournalistNews(username)
            _profileState.value = JournalistProfileUiState(
                isLoading = false,
                member = if (profileResult is Result.Success) profileResult.data else null,
                news = if (newsResult is Result.Success) newsResult.data else emptyList(),
                error = if (profileResult is Result.Error) profileResult.message else null,
            )
        }
    }
}
