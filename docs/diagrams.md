# How Mil palabras works

Two diagrams of the app. GitHub draws them from the Mermaid code below. The editable versions are on the FigJam board [Mil palabras - how it works](https://www.figma.com/board/GV4CAjwpIrzhXYaRpCNzKX).

## How the app and its data fit together

The app keeps all progress on the phone. Backups go to Drive; the weekly sentences skill and the listening coach read them. New sentence files reach the phone through a pull request, the Check action and GitHub Pages. Loading a sentences file from Drive by hand is the dotted path.

```mermaid
flowchart LR
    subgraph phone ["Android phone"]
        app["Mil palabras app (installed from Chrome)"]
        local[("Phone storage: progress, answer log, sentences")]
    end

    subgraph github ["GitHub"]
        pr{"PR merged?"}
        repo[("Repo shayakrach/mil-palabras")]
        check["Check action"]
        pages["GitHub Pages site"]
    end

    subgraph drive ["Google Drive: Mil palabras folder"]
        backups[("Backups")]
        driveSent[("Sentences")]
        listening[("Listening: coach-brief, coach-notes")]
    end

    subgraph claude ["Claude"]
        skill["Weekly sentences skill"]
        coach["Listening coach"]
    end

    app <-->|"Saves every answer"| local
    app -->|"Back up via share sheet"| backups
    backups -->|"Reads newest backup"| skill
    backups -->|"Reads coach summary"| coach
    coach -->|"Writes lesson notes"| listening
    skill -->|"Opens PR, new sentences"| pr
    skill -.->|"Saves a copy"| driveSent
    pr -->|"Yes"| repo
    repo -->|"Runs on main"| check
    check -->|"Publishes"| pages
    pages ==>|"App updates and new sentences"| app
    driveSent -.->|"Load sentences file"| app
```

## How a word moves from new to learned

Steps and wait times come from `nextBox` in `js/engine.js` and `GAP` in `js/config.js`. A word counts as learned at step 3.

```mermaid
flowchart LR
    newWord(["New word"])
    meet["Meet card: word, sentence, sound"]

    subgraph learning ["Learning"]
        s0["Step 0: four options"]
        s1["Step 1: four options, back in 1 min"]
        s2["Step 2: recall, no options, back in 5 min"]
    end

    subgraph learned ["Learned"]
        s3["Step 3: back in 1 hour"]
        s4["Step 4: back in 1 day"]
        s5["Step 5: back in 30 days"]
    end

    newWord -->|"First time"| meet
    meet -->|"Got it"| s0
    s0 -->|"Knew it"| s1
    s1 -->|"Knew it"| s2
    s2 -->|"Knew it, no clue"| s3
    s3 -->|"Knew it"| s4
    s4 -->|"Knew it"| s5
    s1 -.->|"Missed"| s0
    s2 -.->|"Missed"| s0
    s3 -.->|"Second miss"| s2
```
