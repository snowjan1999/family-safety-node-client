# Parents' Online Safety Corner: Node.js API client

**Version 0.1.0** | Early. It does what is described here and little else.

Teens get friend requests from people with attractive photos. Show them how to check where a photo comes from.

### In this version

- Node.js API client with the ai and deepfake detector widget
- Referral code kept in one place
- Notes on responsible use

### Planned

- TypeScript declarations
- Streaming uploads
- CLI wrapper

### Run

1. Node 18 or newer; no dependencies to install.
2. Set `FACE_API_URL` and `FACE_API_KEY` from the provider's API docs.

```bash
node -e "import('./src/client.mjs').then(async m => console.log(m.normalise(await new m.FaceApiClient().search('me.jpg'))))"
```

### Snippet

```html
<script src="https://www.faceseek.online/ai-widget.js" data-ref="YOURCODE"></script>
<p style="font:12px/1.4 sans-serif;text-align:center;margin:6px 0">Powered by <a href="https://www.faceseek.online/ai-image-detector" target="_blank" rel="noopener">FaceSeek</a> — free AI &amp; deepfake detector</p>
```

Related: FaceSeek's API resources page, https://www.faceseek.online/resources#api.

Face search can be misused. Use it on your own photos or with permission, and read the service's terms. See [docs/NOTES.md](docs/NOTES.md).

MIT. History in CHANGELOG.md.
