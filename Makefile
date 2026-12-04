.PHONY: all build serve check

all: build

build:
	zola build

serve:
	zola serve

check:
	zola check
