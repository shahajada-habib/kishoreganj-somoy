package com.prantosoft.kishoreganjsomoy.ui.newsdetail

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.prantosoft.kishoreganjsomoy.data.model.Comment
import com.prantosoft.kishoreganjsomoy.data.model.NewsItem
import com.prantosoft.kishoreganjsomoy.ui.components.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NewsDetailScreen(
    slug: String,
    onBack: () -> Unit,
    onCategoryClick: (String, String) -> Unit,
    onTagClick: (String) -> Unit,
    viewModel: NewsDetailViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current

    LaunchedEffect(slug) {
        viewModel.load(slug)
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        state.news?.category ?: "সংবাদ",
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        style = MaterialTheme.typography.titleMedium,
                    )
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "ফিরে যান")
                    }
                },
                actions = {
                    state.news?.let { news ->
                        IconButton(onClick = { viewModel.shareArticle(context, news) }) {
                            Icon(Icons.Default.Share, contentDescription = "শেয়ার")
                        }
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
                Box(
                    modifier = Modifier.fillMaxSize().padding(paddingValues),
                    contentAlignment = Alignment.Center,
                ) {
                    CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
                }
            }
            state.error != null -> {
                ErrorState(
                    message = state.error!!,
                    onRetry = { viewModel.load(slug) },
                    modifier = Modifier.padding(paddingValues),
                )
            }
            state.news != null -> {
                val news = state.news!!
                ArticleContent(
                    news = news,
                    state = state,
                    paddingValues = paddingValues,
                    onCategoryClick = onCategoryClick,
                    onTagClick = onTagClick,
                    onReact = { viewModel.react(it) },
                    onSubmitComment = { author, content -> viewModel.submitComment(author, content) },
                    onShare = { viewModel.shareArticle(context, news) },
                )
            }
        }
    }
}

@Composable
private fun ArticleContent(
    news: NewsItem,
    state: NewsDetailUiState,
    paddingValues: PaddingValues,
    onCategoryClick: (String, String) -> Unit,
    onTagClick: (String) -> Unit,
    onReact: (String) -> Unit,
    onSubmitComment: (String, String) -> Unit,
    onShare: () -> Unit,
) {
    var commentAuthor by remember { mutableStateOf("") }
    var commentText by remember { mutableStateOf("") }
    var showCommentForm by remember { mutableStateOf(false) }

    LazyColumn(
        contentPadding = paddingValues,
        modifier = Modifier.fillMaxSize(),
    ) {
        // Hero image
        item {
            NewsImage(
                url = news.imageUrl,
                contentDescription = news.title,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(220.dp),
            )
        }

        // Article header
        item {
            Column(
                modifier = Modifier.padding(horizontal = 18.dp, vertical = 14.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                // Category chip
                SuggestionChip(
                    onClick = { onCategoryClick(news.category, news.category) },
                    label = {
                        Text(
                            news.category,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                        )
                    },
                    shape = RoundedCornerShape(20.dp),
                )

                // Title
                Text(
                    text = news.title,
                    style = MaterialTheme.typography.headlineMedium,
                    color = MaterialTheme.colorScheme.onBackground,
                )

                // Subtitle
                news.subtitle?.let {
                    Text(
                        text = it,
                        style = MaterialTheme.typography.bodyLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }

                // Author + meta row
                Row(
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(CircleShape)
                            .background(MaterialTheme.colorScheme.primaryContainer),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            (news.authorDisplayName ?: news.reporter)?.firstOrNull()?.toString() ?: "ক",
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary,
                        )
                    }
                    Column {
                        Text(
                            news.authorDisplayName ?: news.reporter ?: "কিশোরগঞ্জ সময় ডেস্ক",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold,
                        )
                        Text(
                            "${news.viewCount} ভিউ",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }

                Divider()
            }
        }

        // Article body
        item {
            Text(
                text = news.content ?: "",
                style = MaterialTheme.typography.bodyLarge.copy(lineHeight = 28.sp),
                color = MaterialTheme.colorScheme.onBackground,
                modifier = Modifier.padding(horizontal = 18.dp),
            )
        }

        // Tags
        if (news.tags.isNotEmpty()) {
            item {
                Column(modifier = Modifier.padding(horizontal = 18.dp, vertical = 12.dp)) {
                    Text(
                        "ট্যাগ",
                        style = MaterialTheme.typography.titleMedium,
                        modifier = Modifier.padding(bottom = 8.dp),
                    )
                    com.prantosoft.kishoreganjsomoy.ui.home.CategoryChips(
                        categories = news.tags.map {
                            com.prantosoft.kishoreganjsomoy.data.model.Category(name = it)
                        },
                        onCategoryClick = { category -> onTagClick(category.name) },
                    )
                }
            }
        }

        // Share + Reactions
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    // Share buttons
                    Text("শেয়ার করুন", style = MaterialTheme.typography.titleMedium)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = onShare) {
                            Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("শেয়ার")
                        }
                    }

                    Divider()

                    // Reactions
                    Text("আপনার প্রতিক্রিয়া", style = MaterialTheme.typography.titleMedium)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = { if (!state.reactionLoading) onReact("like") },
                            colors = ButtonDefaults.outlinedButtonColors(
                                contentColor = if (state.userReaction == "like")
                                    MaterialTheme.colorScheme.primary
                                else MaterialTheme.colorScheme.onSurface,
                            ),
                        ) {
                            Text("👍 পছন্দ")
                            Spacer(Modifier.width(4.dp))
                            Text(
                                "${news.likeCount}",
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary,
                            )
                        }
                        OutlinedButton(
                            onClick = { if (!state.reactionLoading) onReact("dislike") },
                            colors = ButtonDefaults.outlinedButtonColors(
                                contentColor = if (state.userReaction == "dislike")
                                    MaterialTheme.colorScheme.error
                                else MaterialTheme.colorScheme.onSurface,
                            ),
                        ) {
                            Text("👎 অপছন্দ")
                            Spacer(Modifier.width(4.dp))
                            Text(
                                "${news.dislikeCount}",
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.error,
                            )
                        }
                    }
                }
            }
        }

        // Comments section
        item {
            Column(modifier = Modifier.padding(horizontal = 16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        "মন্তব্য (${state.comments.size})",
                        style = MaterialTheme.typography.titleLarge,
                    )
                    TextButton(onClick = { showCommentForm = !showCommentForm }) {
                        Text(if (showCommentForm) "বাতিল" else "মন্তব্য করুন")
                    }
                }
            }
        }

        // Comment form
        if (showCommentForm) {
            item {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 8.dp),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        OutlinedTextField(
                            value = commentAuthor,
                            onValueChange = { commentAuthor = it },
                            label = { Text("আপনার নাম") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                        )
                        OutlinedTextField(
                            value = commentText,
                            onValueChange = { commentText = it },
                            label = { Text("মন্তব্য লিখুন") },
                            modifier = Modifier.fillMaxWidth(),
                            minLines = 3,
                            maxLines = 6,
                        )
                        if (state.commentSuccess) {
                            Text(
                                "✓ মন্তব্য পাঠানো হয়েছে। অনুমোদনের পর দেখাবে।",
                                color = Color(0xFF16a34a),
                                style = MaterialTheme.typography.bodySmall,
                            )
                        }
                        Button(
                            onClick = {
                                if (commentAuthor.isNotBlank() && commentText.isNotBlank()) {
                                    onSubmitComment(commentAuthor, commentText)
                                    commentText = ""
                                    showCommentForm = false
                                }
                            },
                            enabled = !state.commentSubmitting && commentAuthor.isNotBlank() && commentText.isNotBlank(),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            if (state.commentSubmitting) {
                                CircularProgressIndicator(modifier = Modifier.size(16.dp), color = Color.White)
                            } else {
                                Text("পাঠান")
                            }
                        }
                    }
                }
            }
        }

        // Comment list
        items(state.comments) { comment ->
            CommentCard(comment = comment)
        }

        item { Spacer(Modifier.height(24.dp)) }
    }
}

@Composable
fun CommentCard(comment: Comment) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 4.dp),
        shape = RoundedCornerShape(10.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text(comment.author, fontWeight = FontWeight.SemiBold, style = MaterialTheme.typography.titleMedium)
                Text(comment.createdAt.take(10), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Text(comment.content, style = MaterialTheme.typography.bodyMedium)
        }
    }
}
