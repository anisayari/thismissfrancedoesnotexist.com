---
layout: default
lang: fr
---

{% assign portraits = site.static_files | where: "extname", ".png" | where_exp: "file", "file.path contains '/assets/image/seed'" %}
<main class="gallery">
  <h1>This Miss France Does Not Exist</h1>
  {% if portraits.size > 0 %}
  <img id="face" src="{{ portraits.first.path | relative_url | escape }}" width="256" height="256" alt="Portrait fictif généré par StyleGAN2">
  <button type="button" id="next-portrait" hidden>Autre portrait</button>
  <p id="portrait-status" role="status"></p>
  {% else %}
  <p>Aucun portrait disponible pour le moment.</p>
  {% endif %}
  <p class="credits">Ces visages sont imaginaires. Ils ont été générés avec
    <a href="https://arxiv.org/abs/1912.04958">StyleGAN2</a>, un modèle de
    <a href="https://research.nvidia.com/person/tero-karras">Tero Karras et son équipe</a>.
    Un projet de <a href="https://www.youtube.com/c/defendintelligence-tech">Defend Intelligence</a>.
  </p>
</main>

<script id="portraits" type="application/json">
[
{% for portrait in portraits %}{{ portrait.path | relative_url | jsonify }}{% unless forloop.last %},{% endunless %}
{% endfor %}
]
</script>
<script defer src="{{ '/assets/gallery.js' | relative_url }}"></script>
