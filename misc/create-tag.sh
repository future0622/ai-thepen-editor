#!/bin/bash -e

SEMANTIC_VERSION=0.0.0
# Following semantic versioning
# https://semver.org/
# But it is too much work to update the semantic version every time, so I embed the date as a pre-release.
TAG=$( date "+v${SEMANTIC_VERSION}-%Y%m%d%H%M" )

git fetch origin main
git tag $TAG origin/main
git push origin $TAG
