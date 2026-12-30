package com.prantosoft.kishoreganjsomoy.ui.auth

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.prantosoft.kishoreganjsomoy.data.repository.AuthStore
import com.prantosoft.kishoreganjsomoy.data.repository.NewsRepository
import com.prantosoft.kishoreganjsomoy.data.repository.Result
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

data class AuthUiState(
    val isLoading: Boolean = false,
    val error: String? = null,
    val isLoggedIn: Boolean = false,
    val role: String? = null,
    val username: String? = null,
    val name: String? = null,
    val token: String? = null,
)

@HiltViewModel
class AuthViewModel @Inject constructor(
    private val repository: NewsRepository,
    private val authStore: AuthStore,
) : ViewModel() {

    private val _state = MutableStateFlow(AuthUiState())
    val state = _state.asStateFlow()

    init {
        viewModelScope.launch {
            authStore.token.collect { token ->
                if (token != null) {
                    val username = authStore.username.first()
                    val role = authStore.role.first()
                    val name = authStore.name.first()
                    _state.value = AuthUiState(
                        isLoggedIn = true,
                        token = token,
                        username = username,
                        role = role,
                        name = name,
                    )
                } else {
                    _state.value = AuthUiState(isLoggedIn = false)
                }
            }
        }
    }

    fun login(username: String, password: String) {
        viewModelScope.launch {
            _state.value = _state.value.copy(isLoading = true, error = null)
            when (val result = repository.login(username.trim(), password.trim())) {
                is Result.Success -> {
                    val data = result.data
                    authStore.saveAuth(data.token, data.username, data.role, data.name)
                    _state.value = _state.value.copy(
                        isLoading = false,
                        isLoggedIn = true,
                        token = data.token,
                        role = data.role,
                        username = data.username,
                        name = data.name,
                    )
                }
                is Result.Error -> {
                    _state.value = _state.value.copy(
                        isLoading = false,
                        error = "ব্যবহারকারীর নাম বা পাসওয়ার্ড ভুল",
                    )
                }
                else -> {}
            }
        }
    }

    fun logout() {
        viewModelScope.launch {
            authStore.clearAuth()
            _state.value = AuthUiState(isLoggedIn = false)
        }
    }
}
