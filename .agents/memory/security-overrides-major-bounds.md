---
name: Overrides de sécurité bornés
description: Garder les overrides de dépendances vulnérables dans une plage majeure compatible avec leurs consommateurs.
---

Pour corriger une vulnérabilité transitive, borner l’override à la version majeure que le parent prend en charge lorsqu’un changement de majeure pourrait casser son chargement ou son API. Un simple plancher `>=` peut sélectionner une majeure incompatible.

**Why:** un override `js-yaml >=4.3.2` a sélectionné js-yaml 5, ce qui empêchait Orval de démarrer.

**How to apply:** vérifier les contraintes du parent et tester les commandes réellement utilisées (codegen, build, tests) après toute mise à jour des overrides.
