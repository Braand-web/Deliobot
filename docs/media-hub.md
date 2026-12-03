# Included media: Higgsfield and fal.ai

With a Delio account connected and no fal.ai key of your own, every bot can use
the whole Higgsfield and fal.ai APIs, paid from the account's Delio credits. The
operator's keys stay on the portal; the app only ever holds its device token.

## Simple tools and Auto

`generate_image` and `generate_video` choose the model themselves when `model`
is left out and the bot has no media model of its own:

- the bot describes the need: `need.quality` (`draft`, `standard`, `premium`)
  and `need.needs` (`text`, `photo`, `cinematic`, `talking`, `sound`,
  `character`); without it, Auto reads the prompt;
- Auto keeps the models that cover every need at that quality, prices each one
  live (Higgsfield's estimate, fal.ai's list price), runs the cheapest first, or
  the best first for `premium`;
- the model used last in the conversation goes first, so a series keeps one
  style; a model that failed twice in the last hour goes last;
- when a model fails, the next one runs; when the account lacks credits or a
  price needs the person's agreement, only cheaper models are tried;
- the reply says which model ran, on which provider, and at what price.

`model: "higgsfield:<endpoint>"` runs that Higgsfield model directly.

Auto also:

- goes down one quality level, and says so, when the Delio balance is under 5
  USD or the best model would take more than a quarter of it;
- makes a cheap draft (up to 5 seconds) before a video that would cost more
  than 1 USD, and says the final price; the bot makes the final video with
  `confirmed: true` once the person agreed;
- learns from 👍 and 👎 on the pictures and videos it made: among models of
  close price (or equal quality for `premium`) the better liked goes first, a
  model with a net score of −2 or less goes last, and a 👎 moves that model
  behind the others for the rest of the conversation. The operator sees the
  totals per model in the console, never the media.

## The whole API

| Tool | What it does |
|---|---|
| `media_models` | Lists the included models, with their kind (image, edit, video, music, voice, sound, 3d). |
| `media_model` | Shows one model's input fields and the price of an example input. |
| `media_run` | Runs any model with any input; files in the bot's folder are uploaded first. Pictures, videos and sound are attached to the reply, other outputs are saved under `media/` in the bot's folder. |
| `media_status` | Follows a run that took longer than the reply could wait. |
| `media_cancel` | Cancels a run still queued; its credits come back. |

A run priced above the operator's confirmation threshold (1 USD by default)
returns its price first; the bot runs it again with `confirmed: true` only after
the person agrees. Higgsfield deletes outputs after 7 days, so the app keeps a
copy as soon as a run finishes.

## Operator settings

In the console, **Médias & clés** holds the Higgsfield key (`id:secret`), its
webhook secret (`whsec_…`) and the fal.ai key, shows whether each provider is
ready, and sets each provider on or off, the margin, blocked models, the
confirmation threshold and the number of runs at once per workspace.

## Your own Higgsfield account

Each bot's Media settings list the included Higgsfield models with an
indicative price, and choose whose Higgsfield the bot uses: included (Delio
credits) or the person's own account through its connector. Left on
automatic, a bot uses the person's account when its connector is set up.

The Higgsfield connector stays available: a person who connects their own
Higgsfield account keeps its tools, paid on that account rather than in Delio
credits.
