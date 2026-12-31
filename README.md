# annotabene

Browser extension for keeping notes of (and *on*) all the text you come across. Written in WXT, so it should run on all major browsers. Tested (and used regularly) on Vivaldi, Brave and Firefox.

![alt text](public/example.png)

## Installation

```
git clone https://github.com/winkt0/annotabene.git
cd annotabene
pnpm build -b [YOUR BROWSER]
# for example, to build for Safari:
# pnpm build -b safari
```

The extension build should be in `.output`, which you now just have to add to your browser as a local extension.