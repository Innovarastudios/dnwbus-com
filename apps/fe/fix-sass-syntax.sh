#!/bin/bash

# Fix SASS-specific syntax in CSS files
find src -name "*.css" -type f -exec sed -i '' \
  -e '/@mixin hover {/,/}/d' \
  -e 's/@include colors__header;/background-color: var(--color-header-bg); color: var(--color-header-fg);/g' \
  -e 's/@include colors__header--inverse;/background-color: var(--color-header-fg); color: var(--color-header-bg);/g' \
  {} \;

# Fix nested & selectors
find src -name "*.css" -type f -exec perl -i -pe 's/&(\w+)/.$1/g' {} \;
find src -name "*.css" -type f -exec perl -i -pe 's/&,\s*&:hover/.logoutButton, .logoutButton:hover/g' {} \;
find src -name "*.css" -type f -exec perl -i -pe 's/&::placeholder/::placeholder/g' {} \;

# Remove double-slash comments
find src -name "*.css" -type f -exec perl -i -pe 's|//.*$|/* $& */|g' {} \;

echo "SASS syntax fixes complete!"