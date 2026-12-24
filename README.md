# 3D warehouse

A plumbing and heating warehouse you can walk through in the browser. You look for an item and it shows you the shelf. You say what happened, for example “took ten couplings for Harris”, and the stock is updated.

**Live demo: _link added after deployment_** (made-up items and codes, saved only in your browser)

![The whole warehouse seen from above](docs/overview.png)

## What it does

- **Find**: by name, size or code. The camera takes you to the bay.
- **Walk**: from above or inside, with keyboard, mouse or touch, and a floor map to jump around.
- **Record**: write a movement in plain words. When something does not add up, such as sixty pieces taken from a box of twenty-two, the agent stops and asks for a recount.
- **Scan**: take a photo of a barcode and it finds the item. Code 128 is decoded by the app itself, other formats where the browser can.
- **Receive goods**: from the delivery note to the shelf, line by line.
- **Keep an eye on it**: items running low, items nobody has touched for months, the summary of the day, a shelf-by-shelf stock count.
- **Watch a day of work**: one minute that shows all of this, on a copy of the data.

![Inside, between the shelves](docs/inside.png)

## What is simulated

- The agent follows written rules: there is no AI model behind it. The code has a place to connect one, and it is off.
- Reading a delivery note from a photo is simulated, with sample notes.
- Items, codes, brands, customers and quantities are made up. The layout was rebuilt from a video walk through a real warehouse; the video, its labels and its names are not in this repository.

## Run it

There is nothing to install and nothing to build:

```sh
npm start    # http://localhost:8080
npm test     # the agent's rules, with Node's test runner
```

The page loads Three.js and its fonts from the internet.

## How it is built

Plain JavaScript modules and Three.js. The shelves, boxes and labels are drawn by the code, not loaded as 3D models. `agente.js` understands the sentences, `dati.js` holds the stock and its movements, `scena.js` and `stanza.js` draw the building, `pagine.js` the side panel.

The interface, data, tests and comments are in English. The code was first written in Italian and identifiers still are. The main ones:

| Italian | English | Italian | English |
| --- | --- | --- | --- |
| `merce` | goods | `agente` | agent |
| `scena`, `stanza` | scene, building | `bolla` | delivery note |
| `luogo`, `sigla` | place, bay code | `giornata` | the simulated day |
| `preso`, `arrivato` | taken, arrived | `lettore` | barcode reader |
| `spostato`, `contato` | moved, counted | `mappa`, `pianta` | map, floor plan |
