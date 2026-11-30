const createCsvWriter = require('csv-writer').createObjectCsvWriter;

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Receive a result from React and append it to the CSV
app.post("/save-result", (req, res) => {
    const { Winner, AverageXTime, AverageOTime, Xalgorithm, Oalgorithm, XDepth, ODepth, TotalGameLength } = req.body;

    const csvWriter = createCsvWriter({//add total game time also
    path: 'data/results.csv',
    header: [
        {id: 'Winner', title: 'Winner'},
        {id: 'AverageXTime', title: 'AverageXTime'},
        {id: 'AverageOTime', title: 'AverageOTime'},
        {id: 'Xalgorithm', title: 'Xalgorithm'},
        {id: 'Oalgorithm', title: 'Oalgorithm'},
        {id: 'XDepth', title: 'XDepth'},
        {id: 'ODepth', title: 'ODepth'},
        { id: 'TotalGameLength', title: 'TotalGameLength' }
        ],
    append: true  
    });
    
    const record = [
        { Winner: Winner,  AverageXTime: AverageXTime, AverageOTime: AverageOTime, Xalgorithm: Xalgorithm, Oalgorithm: Oalgorithm, XDepth: XDepth, ODepth: ODepth, TotalGameLength: TotalGameLength }
    ];
    
    csvWriter.writeRecords(record) // returns a promise
        .then(() => {
            console.log('...Done');
    });

    res.json({ message: "Result saved successfully" });
});

app.listen(PORT, () => {
    console.log(`CSV server running at http://localhost:${PORT}`);
});