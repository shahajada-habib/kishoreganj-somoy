package com.prantosoft.kishoreganjsomoy.ui.journalist

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.prantosoft.kishoreganjsomoy.data.model.TeamMember
import com.prantosoft.kishoreganjsomoy.ui.components.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun JournalistListScreen(
    onBack: () -> Unit,
    onJournalistClick: (String) -> Unit,
    viewModel: JournalistViewModel = hiltViewModel(),
) {
    val state by viewModel.listState.collectAsState()

    LaunchedEffect(Unit) { viewModel.loadTeam() }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("সাংবাদিকবৃন্দ", fontWeight = FontWeight.Bold) },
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
                Box(Modifier.fillMaxSize().padding(paddingValues), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator()
                }
            }
            state.error != null -> {
                ErrorState(
                    message = "সাংবাদিকদের তালিকা লোড করতে সমস্যা হয়েছে",
                    onRetry = { viewModel.loadTeam() },
                    modifier = Modifier.padding(paddingValues),
                )
            }
            state.members.isEmpty() -> {
                EmptyState("কোনো সাংবাদিক পাওয়া যায়নি", modifier = Modifier.padding(paddingValues))
            }
            else -> {
                LazyColumn(contentPadding = paddingValues) {
                    items(state.members, key = { it.id }) { member ->
                        JournalistCard(
                            member = member,
                            onClick = {
                                member.username?.let { onJournalistClick(it) }
                            },
                        )
                    }
                    item { Spacer(Modifier.height(16.dp)) }
                }
            }
        }
    }
}

@Composable
fun JournalistCard(member: TeamMember, onClick: () -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 5.dp)
            .clickable(enabled = member.username != null, onClick = onClick),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            horizontalArrangement = Arrangement.spacedBy(14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            NewsImage(
                url = member.image,
                contentDescription = member.name,
                modifier = Modifier.size(56.dp).clip(CircleShape),
            )
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Text(
                    member.name,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold,
                )
                member.designation?.let {
                    Text(
                        it,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }
                member.bio?.let {
                    Text(
                        it,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
            if (member.articleCount > 0) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        "${member.articleCount}",
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                    Text(
                        "সংবাদ",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}

// ── Journalist Profile Screen ──────────────────────────────────────

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun JournalistProfileScreen(
    username: String,
    onBack: () -> Unit,
    onNewsClick: (String) -> Unit,
    viewModel: JournalistViewModel = hiltViewModel(),
) {
    val state by viewModel.profileState.collectAsState()

    LaunchedEffect(username) { viewModel.loadProfile(username) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(state.member?.name ?: "সাংবাদিক প্রোফাইল", fontWeight = FontWeight.Bold) },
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
                Box(Modifier.fillMaxSize().padding(paddingValues), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator()
                }
            }
            state.error != null || state.member == null -> {
                ErrorState(
                    message = "প্রোফাইল লোড করতে সমস্যা হয়েছে",
                    onRetry = { viewModel.loadProfile(username) },
                    modifier = Modifier.padding(paddingValues),
                )
            }
            else -> {
                val member = state.member!!
                LazyColumn(contentPadding = paddingValues) {
                    // Hero
                    item {
                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            shape = RoundedCornerShape(16.dp),
                        ) {
                            Column(
                                modifier = Modifier.padding(20.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                NewsImage(
                                    url = member.image,
                                    contentDescription = member.name,
                                    modifier = Modifier.size(88.dp).clip(CircleShape),
                                )
                                Text(member.name, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                                member.designation?.let {
                                    Text(it, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.primary)
                                }
                                member.bio?.let {
                                    Text(
                                        it,
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }
                                if (state.news.isNotEmpty()) {
                                    Text(
                                        "${state.news.size}টি সংবাদ",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.primary,
                                        fontWeight = FontWeight.Bold,
                                    )
                                }
                            }
                        }
                    }

                    if (state.news.isNotEmpty()) {
                        item { SectionHeader("প্রকাশিত সংবাদ") }
                        items(state.news, key = { it.id }) { news ->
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
