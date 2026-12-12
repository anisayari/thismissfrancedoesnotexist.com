# This Miss France Does Not Exist

Galerie de portraits synthétiques produits avec StyleGAN2.
Le [site](https://thismissfrancedoesnotexist.com) choisit une nouvelle image
au chargement et permet de changer de portrait au clavier ou au toucher.

## Développement

Avec Ruby et Bundler compatibles avec `Gemfile.lock`, exécuter `bundle install`
puis `bundle exec jekyll serve`. Ajouter les portraits sous
`assets/image/seed*.png`. Jekyll génère la liste des fichiers à la construction.
Éditer les sources à la racine, le répertoire `_site` est une ancienne sortie de compilation.

Pour vérifier une publication sous un sous-chemin, utiliser
`bundle exec jekyll serve --baseurl /demo`. Sur `/demo/`, vérifier que le
bouton charge un portrait différent, que le compteur change et que le premier
portrait reste visible quand JavaScript est désactivé.

Si une image manque, le portrait visible reste affiché. Les autres fichiers
sont proposés en priorité. Quand les alternatives sont épuisées, le bouton
« Réessayer » relance une tentative manuelle. Pour vérifier ce comportement
hors ligne, lancer `node --test _tests/gallery.test.cjs`.
