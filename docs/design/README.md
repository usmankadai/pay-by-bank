# Design screens

These are the finished screens I designed for this project, in the [dark](dark) and [light](light) themes. I use them to check that what I build looks right.

- `phone-` and `laptop-`: the customer's checkout
- `shop-`: the shop's side, which is part two
- `cover` and `phone-frame`: for the cover image and the shop page only, never the real checkout

They are saved at their real size, so one pixel in the image is one CSS pixel. Take exact colours from the tokens in `src/styles`, not from the images, because the images are compressed.

## Where the build differs

If a screen and `AGENTS.md` disagree, `AGENTS.md` is right. The differences I know about:

- The screens promise emails. The demo does not send any, so the build must not say it does.
- The 10 minutes to approve and the 30 minutes a cancelled order is saved are placeholders.
