/* =========================================================
   TRAINLY - posts.js
   Publicações (feed de amigos) — separado das atividades.
   Carregado DEPOIS de main.js na dashboard.
   ========================================================= */
(function () {
  "use strict";

  function showToast(msg, type) {
    if (window.Trainly && window.Trainly.showToast) window.Trainly.showToast(msg, type);
  }

  // Janela de confirmação do próprio site (main.js); sem ela, não apaga nada
  function askDelete() {
    if (!window.Trainly || !window.Trainly.confirm) return Promise.resolve(false);
    return window.Trainly.confirm({
      title: "Apagar publicação",
      message: "Essa publicação, as curtidas e os comentários dela vão ser apagados. Essa ação não pode ser desfeita.",
      confirmLabel: "Apagar"
    });
  }

  // Mesmo caminho do main.js: tudo passa por js/api/ (Supabase)
  async function apiRequest(path, options = {}) {
    if (!window.TrainlySupabase) {
      throw new Error("Não foi possível carregar a conexão com o servidor. Recarregue a página.");
    }
    try {
      return await window.TrainlySupabase.request(path, options);
    } catch (err) {
      // Sessão expirada: volta pra página de boas-vindas
      if (err.status === 401) location.href = "index.php";
      throw err;
    }
  }

  const AVATAR_COLORS = ["#8b5cf6", "#ef4444", "#10b981", "#f59e0b", "#3b82f6", "#ec4899", "#14b8a6"];
  function avatarColor(seed) {
    let hash = 0;
    const str = String(seed);
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  }
  function initials(name) {
    return (name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  }
  function avatarHtml(className, id, name, photoUrl) {
    if (photoUrl) {
      return '<div class="' + className + '" style="background-image:url(\'' + photoUrl + '\');background-size:cover;background-position:center;"></div>';
    }
    return '<div class="' + className + '" style="background:' + avatarColor(id) + '">' + initials(name) + "</div>";
  }
  function timeAgo(dateStr) {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "agora";
    if (mins < 60) return mins + "min atrás";
    const hours = Math.floor(mins / 60);
    if (hours < 24) return hours + "h atrás";
    const days = Math.floor(hours / 24);
    if (days === 1) return "Ontem";
    if (days < 7) return days + "d atrás";
    return new Date(dateStr).toLocaleDateString("pt-BR");
  }
  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  /* ---------------------------------------------------------
     API
     --------------------------------------------------------- */
  async function getPostsFeed() {
    const { feed } = await apiRequest("/posts/feed");
    return feed;
  }
  async function createPost(content, photoFile) {
    const form = new FormData();
    form.append("content", content || "");
    if (photoFile) form.append("photo", photoFile);
    const { post } = await apiRequest("/posts", { method: "POST", body: form });
    return post;
  }
  async function deletePost(id) {
    return apiRequest("/posts/" + id, { method: "DELETE" });
  }
  async function getMyPosts() {
    const { posts } = await apiRequest("/posts/mine");
    return posts;
  }
  async function getUserPosts(userId) {
    const { posts } = await apiRequest("/users/" + userId + "/posts");
    return posts;
  }
  async function togglePostLike(id, currentlyLiked) {
    return apiRequest("/posts/" + id + "/like", { method: currentlyLiked ? "DELETE" : "POST" });
  }
  async function addComment(postId, content) {
    const { comment } = await apiRequest("/posts/" + postId + "/comments", {
      method: "POST",
      body: JSON.stringify({ content })
    });
    return comment;
  }

  /* ---------------------------------------------------------
     Render
     --------------------------------------------------------- */
  // Ícones de curtir/comentar (antes eram emojis 👍 💬)
  const HEART_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
  const COMMENT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';

  function renderComment(c) {
    return (
      '<div class="comment-item">' +
        avatarHtml("feed-avatar small", c.userId, c.userName, c.userAvatarUrl) +
        '<div class="comment-body">' +
          '<span class="comment-author">' + escapeHtml(c.userName) + "</span> " +
          '<span class="comment-text">' + escapeHtml(c.content) + "</span>" +
        "</div>" +
      "</div>"
    );
  }

  function renderPost(p) {
    const photoHtml = p.photoUrl
      ? '<img class="post-photo" src="' + p.photoUrl + '" alt="Foto da publicação">'
      : "";
    const contentHtml = p.content
      ? '<div class="post-content">' + escapeHtml(p.content).replace(/\n/g, "<br>") + "</div>"
      : "";
    const deleteBtn = p.isMine
      ? '<button class="route-icon-btn danger post-delete-btn" type="button" title="Apagar publicação">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>' +
          '<path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>' +
        "</button>"
      : "";
    const commentsHtml = (p.comments || []).map(renderComment).join("");

    return (
      '<div class="post-item" data-post-id="' + p.id + '">' +
        '<div class="post-top">' +
          '<div class="post-author">' +
            avatarHtml("feed-avatar", p.authorId, p.authorName, p.authorAvatarUrl) +
            "<div>" +
              '<div class="feed-author-name">' + escapeHtml(p.authorName) + "</div>" +
              '<div class="feed-post-meta">' + timeAgo(p.date) + "</div>" +
            "</div>" +
          "</div>" +
          deleteBtn +
        "</div>" +
        contentHtml +
        photoHtml +
        '<div class="post-footer">' +
          '<button class="kudos-btn' + (p.likedByMe ? " liked" : "") + '" data-action="like" aria-label="Curtir"' + (p.canLike ? "" : " disabled") + ">" + HEART_SVG + "<span>" + (p.likeCount || 0) + "</span></button>" +
          '<button class="comment-toggle-btn" type="button" aria-label="Comentários">' + COMMENT_SVG + "<span>" + (p.comments ? p.comments.length : 0) + "</span></button>" +
        "</div>" +
        '<div class="post-comments" style="display:none;">' +
          '<div class="comment-list">' + commentsHtml + "</div>" +
          '<div class="comment-input-row">' +
            '<input type="text" class="comment-input" placeholder="Escreva um comentário..." maxlength="500">' +
            '<button class="comment-send-btn" type="button">Enviar</button>' +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function renderPostsFeed(listEl, emptyEl, feed) {
    if (!listEl) return;
    if (!feed.length) {
      listEl.innerHTML = "";
      if (emptyEl) emptyEl.style.display = "block";
      return;
    }
    if (emptyEl) emptyEl.style.display = "none";
    listEl.innerHTML = feed.map(renderPost).join("");
    wirePostInteractions(listEl);
  }

  function wirePostInteractions(listEl) {
    listEl.querySelectorAll(".post-item").forEach((item) => {
      const postId = item.dataset.postId;

      const likeBtn = item.querySelector('[data-action="like"]');
      if (likeBtn) {
        likeBtn.addEventListener("click", async () => {
          if (likeBtn.disabled) return;
          const isLiked = likeBtn.classList.contains("liked");
          likeBtn.disabled = true;
          try {
            const { likeCount, likedByMe } = await togglePostLike(postId, isLiked);
            likeBtn.querySelector("span").textContent = likeCount;
            likeBtn.classList.toggle("liked", likedByMe);
          } catch (err) {
            showToast(err.message || "Não foi possível curtir agora.");
          } finally {
            likeBtn.disabled = false;
          }
        });
      }

      const commentToggle = item.querySelector(".comment-toggle-btn");
      const commentsBox = item.querySelector(".post-comments");
      if (commentToggle && commentsBox) {
        commentToggle.addEventListener("click", () => {
          commentsBox.style.display = commentsBox.style.display === "none" ? "block" : "none";
        });
      }

      const sendBtn = item.querySelector(".comment-send-btn");
      const input = item.querySelector(".comment-input");
      if (sendBtn && input) {
        const submit = async () => {
          const content = input.value.trim();
          if (!content) return;
          sendBtn.disabled = true;
          try {
            const comment = await addComment(postId, content);
            const list = item.querySelector(".comment-list");
            list.insertAdjacentHTML("beforeend", renderComment(comment));
            input.value = "";
            if (commentToggle) {
              commentToggle.querySelector("span").textContent = item.querySelectorAll(".comment-item").length;
            }
          } catch (err) {
            showToast(err.message || "Não foi possível comentar agora.");
          } finally {
            sendBtn.disabled = false;
          }
        };
        sendBtn.addEventListener("click", submit);
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") submit();
        });
      }

      const deleteBtn = item.querySelector(".post-delete-btn");
      if (deleteBtn) {
        deleteBtn.addEventListener("click", async () => {
          if (!(await askDelete())) return;
          try {
            await deletePost(postId);
            item.remove();
          } catch (err) {
            showToast(err.message || "Não foi possível apagar a publicação.");
          }
        });
      }
    });
  }

  /* ---------------------------------------------------------
     Card quadrado de publicação (aba "Publicações" do perfil,
     mesmo formato dos cards de atividade — .pa-card)
     --------------------------------------------------------- */
  // Cartão de publicação da aba "Publicações" do perfil
  function renderPostCard(p) {
    const photoHtml = p.photoUrl
      ? '<div class="pa-photo" style="background-image:url(\'' + p.photoUrl + '\');"></div>'
      : "";
    const text = p.content
      ? escapeHtml(p.content).replace(/\n/g, "<br>")
      : '<span class="pc-empty">Publicação sem texto</span>';
    const deleteBtn = p.isMine
      ? '<button class="route-icon-btn danger post-delete-btn" type="button" title="Apagar publicação" aria-label="Apagar publicação">' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>' +
          '<path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>' +
        "</button>"
      : "";
    const comments = p.comments ? p.comments.length : 0;

    return (
      '<article class="pa-card post-card" data-post-id="' + p.id + '">' +
        photoHtml +
        '<div class="pa-body">' +
          '<div class="pc-top">' +
            '<span class="pc-when">' + timeAgo(p.date) + "</span>" +
            deleteBtn +
          "</div>" +
          '<p class="pc-text">' + text + "</p>" +
          '<div class="pc-foot">' +
            '<button class="kudos-btn pa-kudos' + (p.likedByMe ? " liked" : "") + '" data-action="like" aria-label="Curtir"' + (p.canLike ? "" : " disabled") + ">" + HEART_SVG + "<span>" + (p.likeCount || 0) + "</span></button>" +
            '<span class="pc-comments">' + COMMENT_SVG + "<span>" + comments + " " + (comments === 1 ? "comentário" : "comentários") + "</span></span>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderPostsGrid(listEl, emptyEl, feed) {
    if (!listEl) return;
    if (!feed.length) {
      listEl.innerHTML = "";
      if (emptyEl) emptyEl.style.display = "block";
      return;
    }
    if (emptyEl) emptyEl.style.display = "none";
    listEl.innerHTML = feed.map(renderPostCard).join("");
    wirePostGridInteractions(listEl);
  }

  function wirePostGridInteractions(listEl) {
    listEl.querySelectorAll(".post-card").forEach((item) => {
      const postId = item.dataset.postId;

      const likeBtn = item.querySelector('[data-action="like"]');
      if (likeBtn) {
        likeBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          if (likeBtn.disabled) return;
          const isLiked = likeBtn.classList.contains("liked");
          likeBtn.disabled = true;
          try {
            const { likeCount, likedByMe } = await togglePostLike(postId, isLiked);
            likeBtn.querySelector("span").textContent = likeCount;
            likeBtn.classList.toggle("liked", likedByMe);
          } catch (err) {
            showToast(err.message || "Não foi possível curtir agora.");
          } finally {
            likeBtn.disabled = false;
          }
        });
      }

      const deleteBtn = item.querySelector(".post-delete-btn");
      if (deleteBtn) {
        deleteBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          if (!(await askDelete())) return;
          try {
            await deletePost(postId);
            item.remove();
          } catch (err) {
            showToast(err.message || "Não foi possível apagar a publicação.");
          }
        });
      }
    });
  }

  /* ---------------------------------------------------------
     Modal de criar publicação
     --------------------------------------------------------- */
  function initCreatePostModal(onCreated) {
    const overlay = document.getElementById("createPostOverlay");
    if (!overlay) return;

    const composerInput = document.getElementById("composerInput");
    const composerBtn = document.getElementById("composerBtn");
    const cancelBtn = document.getElementById("cancelPostBtn");
    const saveBtn = document.getElementById("savePostBtn");
    const contentField = document.getElementById("postContent");
    const photoField = document.getElementById("postPhoto");

    function open() {
      contentField.value = "";
      if (photoField) photoField.value = "";
      overlay.classList.add("open");
      contentField.focus();
    }
    function close() {
      overlay.classList.remove("open");
    }

    if (composerInput) composerInput.addEventListener("click", open);
    if (composerBtn) composerBtn.addEventListener("click", open);
    if (cancelBtn) cancelBtn.addEventListener("click", close);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });

    if (saveBtn) {
      saveBtn.addEventListener("click", async () => {
        const content = contentField.value.trim();
        const photoFile = photoField && photoField.files[0] ? photoField.files[0] : null;
        if (!content && !photoFile) {
          showToast("Escreva algo ou anexe uma foto para publicar.");
          return;
        }
        saveBtn.disabled = true;
        saveBtn.textContent = "Publicando...";
        try {
          await createPost(content, photoFile);
          showToast("Publicação criada!");
          close();
          if (onCreated) onCreated();
        } catch (e) {
          showToast(e.message || "Não foi possível publicar agora.");
        } finally {
          saveBtn.disabled = false;
          saveBtn.textContent = "Publicar";
        }
      });
    }
  }

  // Deixa o fim da lista de publicações rente ao fim da coluna lateral
  // (Volume Semanal, Recordes, Meta...). Se as colunas ficarem empilhadas
  // (celular/tela estreita), volta ao limite padrão do CSS (70vh).
  function alignFeedToSidebar(listEl) {
    const sidebar = document.querySelector(".dashboard-sidebar");
    if (!sidebar) return;

    let queued = false;
    function apply() {
      queued = false;
      const feedRect = listEl.getBoundingClientRect();
      const sideRect = sidebar.getBoundingClientRect();
      const sideBySide = sideRect.left >= feedRect.right - 1;
      if (!sideBySide) {
        listEl.style.maxHeight = "";
        return;
      }
      const available = Math.round(sideRect.bottom - feedRect.top);
      listEl.style.maxHeight = Math.max(320, available) + "px";
    }
    function schedule() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(apply);
    }

    window.addEventListener("resize", schedule);
    if (window.ResizeObserver) {
      // a sidebar muda de altura (detalhe do dia, metas) e o topo da página
      // muda quando as métricas carregam
      const ro = new ResizeObserver(schedule);
      ro.observe(sidebar);
      ro.observe(document.body);
    }
    schedule();
  }

  async function initPostsFeed() {
    const listEl = document.getElementById("feedList");
    if (!listEl) return; // não é o dashboard

    alignFeedToSidebar(listEl);

    async function load() {
      try {
        const feed = await getPostsFeed();
        renderPostsFeed(listEl, document.getElementById("feedEmpty"), feed);
      } catch (e) {
        showToast(e.message || "Não foi possível carregar o feed.");
      }
    }

    initCreatePostModal(load);
    await load();
  }

  /* ---------------------------------------------------------
     Aba "Publicações" do perfil (próprio ou de outro usuário)
     --------------------------------------------------------- */
  async function initProfilePosts() {
    const listEl = document.getElementById("profilePostsList");
    if (!listEl) return; // não é a página de perfil

    const emptyEl = document.getElementById("profilePostsEmpty");
    const statPostsEl = document.getElementById("statPosts");
    const viewUserId = new URLSearchParams(location.search).get("user");

    try {
      const posts = viewUserId ? await getUserPosts(viewUserId) : await getMyPosts();
      renderPostsGrid(listEl, emptyEl, posts);
      if (statPostsEl) statPostsEl.textContent = posts.length;
    } catch (e) {
      showToast(e.message || "Não foi possível carregar as publicações.");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPostsFeed();
    initProfilePosts();
  });
})();