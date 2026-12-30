package com.prantosoft.kishoreganjsomoy.data.repository

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

val Context.dataStore: DataStore<Preferences> by preferencesDataStore(name = "kishoreganj_somoy_prefs")

@Singleton
class AuthStore @Inject constructor(
    @ApplicationContext private val context: Context,
) {
    companion object {
        val KEY_TOKEN = stringPreferencesKey("jwt_token")
        val KEY_USERNAME = stringPreferencesKey("username")
        val KEY_ROLE = stringPreferencesKey("role")
        val KEY_NAME = stringPreferencesKey("name")
    }

    val token: Flow<String?> = context.dataStore.data.map { it[KEY_TOKEN] }
    val username: Flow<String?> = context.dataStore.data.map { it[KEY_USERNAME] }
    val role: Flow<String?> = context.dataStore.data.map { it[KEY_ROLE] }
    val name: Flow<String?> = context.dataStore.data.map { it[KEY_NAME] }

    suspend fun saveAuth(token: String, username: String, role: String, name: String?) {
        context.dataStore.edit {
            it[KEY_TOKEN] = token
            it[KEY_USERNAME] = username
            it[KEY_ROLE] = role
            if (name != null) it[KEY_NAME] = name
        }
    }

    suspend fun clearAuth() {
        context.dataStore.edit {
            it.remove(KEY_TOKEN)
            it.remove(KEY_USERNAME)
            it.remove(KEY_ROLE)
            it.remove(KEY_NAME)
        }
    }

    fun bearerToken(raw: String) = "Bearer $raw"
}
