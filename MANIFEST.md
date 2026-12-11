# Artifact manifest

- Title: Lead Week
- Capabilities: `sample`, `db`, `user`, `downloads` (declared as `{"db":{},"downloads":{},"sample":{},"user":{}}`)
- Runtime contract: 0.2.96 (pinned; do not upgrade without testing)
- Fonts: Bricolage Grotesque, IBM Plex Sans, IBM Plex Mono (Google Fonts)

## Stored data (per user, `data/users/<id>/`)

- `campaign`: settings, week, relationships, memories, notes, skills, journal, flags
- `i_<campaignId>_<itemId>`: one document per situation (messages, debrief, the player's guess)
