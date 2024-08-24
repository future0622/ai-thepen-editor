.PHONY: check
check: biome-check

.PHONY: biome-check
biome-check:
	biome ci --linter-enabled=false --organize-imports-enabled=false .

.PHONY: fmt-fix
fmt-fix:
	biome format --write .

.PHONY: release
release:
	./misc/create-tag.sh