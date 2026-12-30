package com.prantosoft.kishoreganjsomoy.ui.home

import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.prantosoft.kishoreganjsomoy.data.model.BreakingNews
import com.prantosoft.kishoreganjsomoy.data.model.Category
import com.prantosoft.kishoreganjsomoy.data.model.NewsItem
import com.prantosoft.kishoreganjsomoy.ui.components.*
import kotlinx.coroutines.delay

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    onNewsClick: (String) -> Unit,
    onCategoryClick: (Category) -> Unit,
    onSearchClick: () -> Unit,
    onJournalistsClick: () -> Unit,
    onLoginClick: () -> Unit,
    isLoggedIn: Boolean,
    viewModel: HomeViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            "কিশোরগঞ্জ সময়",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.ExtraBold,
                            color = MaterialTheme.colorScheme.primary,
                        )
                        Text(
                            "সবার আগে সত্য খবর",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                },
                actions = {
                    IconButton(onClick = onSearchClick) {
                        Icon(Icons.Default.Search, contentDescription = "খুঁজুন")
                    }
                    IconButton(onClick = onJournalistsClick) {
                        Icon(Icons.Default.Group, contentDescription = "সাংবাদিক")
                    }
                    IconButton(onClick = onLoginClick) {
                        Icon(
                            if (isLoggedIn) Icons.Default.AccountCircle else Icons.Default.Person,
                            contentDescription = if (isLoggedIn) "ড্যাশবোর্ড" else "লগইন",
                            tint = if (isLoggedIn) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface
                        )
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
                LazyColumn(
                    contentPadding = paddingValues,
                    modifier = Modifier.fillMaxSize(),
                ) {
                    items(6) { NewsCardSkeleton() }
                }
            }
            state.error != null && state.latestNews.isEmpty() -> {
                ErrorState(
                    message = "সংবাদ লোড করতে সমস্যা হয়েছে",
                    onRetry = { viewModel.load() },
                    modifier = Modifier.padding(paddingValues),
                )
            }
            else -> {
                LazyColumn(
                    contentPadding = paddingValues,
                    modifier = Modifier.fillMaxSize(),
                ) {
                    // Breaking news ticker
                    if (state.breakingNews.isNotEmpty()) {
                        item {
                            BreakingNewsTicker(items = state.breakingNews)
                        }
                    }

                    // Category chips
                    if (state.categories.isNotEmpty()) {
                        item {
                            CategoryChips(
                                categories = state.categories,
                                onCategoryClick = onCategoryClick,
                            )
                        }
                    }

                    // Featured news
                    if (state.featuredNews.isNotEmpty()) {
                        item { SectionHeader("শীর্ষ সংবাদ") }
                        items(state.featuredNews.take(3), key = { "feat_${it.id}" }) { news ->
                            FeaturedNewsCard(
                                item = news,
                                onClick = { onNewsClick(news.slug ?: news.id.toString()) },
                            )
                        }
                    }

                    // Latest news
                    if (state.latestNews.isNotEmpty()) {
                        item { SectionHeader("সর্বশেষ") }
                        items(state.latestNews, key = { it.id }) { news ->
                            NewsCard(
                                item = news,
                                onClick = { onNewsClick(news.slug ?: news.id.toString()) },
                            )
                        }
                    }

                    item { Spacer(Modifier.height(16.dp)) }
                }
            }
        }
    }
}

@Composable
fun BreakingNewsTicker(items: List<BreakingNews>) {
    val scrollState = rememberScrollState()
    val texts = items.joinToString("   ●   ") { it.text }

    LaunchedEffect(texts) {
        if (texts.isBlank()) return@LaunchedEffect
        while (true) {
            scrollState.animateScrollTo(
                scrollState.maxValue,
                animationSpec = tween(
                    durationMillis = (texts.length * 80).coerceAtLeast(1000),
                    easing = LinearEasing
                ),
            )
            delay(500)
            scrollState.scrollTo(0)
            delay(500)
        }
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.primary)
            .padding(vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            modifier = Modifier
                .background(Color.White.copy(alpha = 0.2f))
                .padding(horizontal = 10.dp, vertical = 4.dp),
        ) {
            Text(
                "🔴 ব্রেকিং",
                style = MaterialTheme.typography.labelSmall,
                color = Color.White,
                fontWeight = FontWeight.Bold,
            )
        }
        Spacer(Modifier.width(8.dp))
        Text(
            text = texts,
            style = MaterialTheme.typography.bodySmall,
            color = Color.White,
            maxLines = 1,
            overflow = TextOverflow.Clip,
            modifier = Modifier.horizontalScroll(scrollState, enabled = false),
        )
    }
}

@Composable
fun CategoryChips(categories: List<Category>, onCategoryClick: (Category) -> Unit) {
    LazyRow(
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        items(categories) { category ->
            FilterChip(
                selected = false,
                onClick = { onCategoryClick(category) },
                label = {
                    Text(
                        category.name,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Medium,
                    )
                },
                shape = RoundedCornerShape(20.dp),
            )
        }
    }
}
