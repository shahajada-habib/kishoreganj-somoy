package com.prantosoft.kishoreganjsomoy.ui.category

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.prantosoft.kishoreganjsomoy.ui.components.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CategoryScreen(
    categoryName: String,
    categoryValue: String = "",
    isTag: Boolean = false,
    onBack: () -> Unit,
    onNewsClick: (String) -> Unit,
    viewModel: CategoryViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()

    LaunchedEffect(categoryValue, categoryName) {
        if (isTag) viewModel.loadByTag(categoryName)
        else viewModel.load(categoryValue, categoryName)
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            if (isTag) "#$categoryName" else categoryName,
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold,
                        )
                        if (state.news.isNotEmpty()) {
                            Text(
                                "${state.news.size}টি সংবাদ",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "ফিরে যান")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.surface,
                ),
            )
        },
    ) { paddingValues ->
        when {
            state.isLoading -> {
                LazyColumn(contentPadding = paddingValues) {
                    items(5) { NewsCardSkeleton() }
                }
            }
            state.error != null -> {
                ErrorState(
                    message = "সংবাদ লোড করতে সমস্যা হয়েছে",
                    onRetry = {
                        if (isTag) viewModel.loadByTag(categoryName)
                        else viewModel.load(categoryValue, categoryName)
                    },
                    modifier = Modifier.padding(paddingValues),
                )
            }
            state.news.isEmpty() -> {
                EmptyState(
                    message = "এই বিভাগে কোনো সংবাদ নেই",
                    modifier = Modifier.padding(paddingValues),
                )
            }
            else -> {
                LazyColumn(contentPadding = paddingValues) {
                    items(state.news, key = { it.id }) { news ->
                        NewsCard(
                            item = news,
                            onClick = { onNewsClick(news.slug ?: news.id.toString()) },
                        )
                    }
                    item { Spacer(Modifier.height(16.dp)) }
                }
            }
        }
    }
}
