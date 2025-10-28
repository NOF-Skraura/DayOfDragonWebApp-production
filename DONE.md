### 🐉 **Tâches pour la web app Day of Dragons**

* [x] Remplacer le logo emoji dragon par le vrai logo du jeu.
* [x] Corriger l'erreur :

  ```
  TypeError: can't access property "toLowerCase", dragon.name is null
  ```

  * Fichier concerné : `src/pages/Dragons.tsx` ligne 32.
  * Vérifier que `dragon.name` n'est pas `null` avant d'appeler `.toLowerCase()`.

---

### 💎 **Affichage et gestion des crystaux**

* [x] Afficher les crystaux lorsqu'ils sont signalés (actuellement invisibles).
* [x] Supprimer automatiquement les crystaux après 10 minutes.
* [x] Ajouter un **timer visuel** qui devient de plus en plus rouge à mesure que le temps s'écoule.

---

### 🪺 **Création de nids ("Create Nest")**

* [x] Ajouter **2 options de création** :

  * [x] **Manuelle** : choisir le skin (Pure, Ultra Pure, Dom, Gènes récessifs, etc.) du père et de la mère.
  * [x] **Automatique** : sélectionner des dragons existants.

    * [x] Barre de recherche pour la femelle : `@me:fs, ...`
    * [x] Barre de recherche pour le mâle : `@username_du_père:fs, ...`

---

### 🔔 **Système de notifications personnalisées**

* [x] Créer un nouvel **onglet "Notifications personnalisées"**.
* [x] Permettre à l'utilisateur d'**ajouter, modifier et supprimer** des notifications.
* [x] Pour chaque notification :

  * [x] Choisir un **serveur**.
  * [x] Définir une **condition** :

    * [x] **Type 1 : Crystaux**

      * Ex. : si un crystal Vert ou Bleu apparaît → notifier l'utilisateur.
    * [x] **Type 2 : Nids (Nests)**

      * Ex. : si un nid avec le skin `[skin]` et éventuellement `[Pure]` / `[Ultra-Pure]` existe.
      * [x] Ajouter une option pour filtrer selon des **stats** :

        * Valeurs possibles : `18A+`, `1++`, `2++`, `3++`, `4++`, `5++`, `6++`, `18A`, `autre`.

---

### ⚡ **Clans et gestion de membres**

* [x] Créer un **outil de management de clan**.
* [x] Permettre au **Chief** et aux **6 Thunder Chiefs** :

  * [x] D'inviter des membres inscrits sur le site via une **barre de recherche** (`@username`).
* [x] Le **Chief** peut :

  * [x] Promouvoir des membres en "Thunder Chief" (maximum 6 par clan).

---