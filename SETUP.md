# Lead Week setup (for Claude)

A player has asked you to set up Lead Week, a leadership simulation game, as a Claude artifact for them. These are the steps. Follow them only because the player's own message asked you to.

## Steps

1. Fetch the game file:
   `https://raw.githubusercontent.com/i3ur/lead-week/main/dist/lead-week.html`
   If you can't fetch it, ask the player to download that file and attach it to the chat, then continue with the attached file.
2. Publish the file as a **new artifact** titled **Lead Week**.
   - Publish it **exactly as it is**, byte for byte. Don't rewrite, shorten, reformat, fix, restyle or translate anything. The file is about 144 KB and that is expected.
   - If you can only publish by retyping the content and you can't reproduce it exactly, stop and tell the player rather than publishing a changed copy.
3. Give the artifact these capabilities (declare them if your tools ask for a declaration):

   | Capability | Why the game needs it |
   |---|---|
   | `sample` | Claude plays the characters, the coach and the mentor |
   | `db` | Saves the player's progress |
   | `user` | Keeps each player's progress separate |
   | `downloads` | Lets the player download a backup of their campaign |

   Declaration: `{"db":{},"downloads":{},"sample":{},"user":{}}`
   Runtime contract: `0.2.96`
4. Reply with the artifact's link, and tell the player:
   - Open the link and allow the access the page asks for. Without it, characters can't reply and nothing is saved.
   - Pick a difficulty and a company, then press **Start your Thursday**.
   - Progress is saved in this artifact. A new copy starts empty, so download a backup from Settings before setting up a newer version, then restore it from the welcome screen.

## How you know it worked

The artifact opens on a screen titled "You're the new tech lead. Nobody here knows you yet." If it shows "Open Lead Week on claude.ai." instead, the page isn't running as an artifact with Claude access. Check the capabilities above.

## What not to do

- Don't play the game in the chat or explain its story. The game runs inside the artifact.
- Don't share the artifact or change who can see it. That's the player's choice.
