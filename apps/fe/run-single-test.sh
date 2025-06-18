#!/bin/bash
# Script to run a single feature file for focused testing

if [ -z "$1" ]; then
  echo "Usage: ./run-single-test.sh <feature-file>"
  echo "Example: ./run-single-test.sh homepage-cta"
  exit 1
fi

# Run the specific feature file
NODE_OPTIONS="--import tsx" npx cucumber-js "../../e2e/features/$1.feature" -r ../../e2e/steps -r ../../e2e/support --format progress