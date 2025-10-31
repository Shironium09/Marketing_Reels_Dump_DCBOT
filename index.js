const { Client, GatewayIntentBits } = require("discord.js");
const { google } = require("googleapis");
const fs = require("fs");
const dotenv = require("dotenv");
dotenv.config({path: './.env.google'});
dotenv.config({path: './.env.conf'});

console.log("Google Key loaded:", !!process.env.GOOGLE_PRIVATE_KEY);
console.log("BOT_TOKEN loaded:", !!process.env.BOT_TOKEN);

const keyWords = [

'youtube',
'shorts',
'instagram',
'facebook',
'share',
'shares',
'tiktok'

]

const credentials = {
  client_email: process.env.GOOGLE_CLIENT_EMAIL,
  private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
};

const auth = new google.auth.GoogleAuth({
    credentials,
    scopes:["https://www.googleapis.com/auth/spreadsheets"],
})

const sheets = google.sheets({version: "v4", auth});
const SHEETID = "{your_google_sheet_id_here}";
const RANGE = "Sheet1!A:C"

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

async function writeSheet(link, sender, date){

    try{
    const res = await sheets.spreadsheets.values.append({
        spreadsheetId: SHEETID,
        range: RANGE,
        valueInputOption: "RAW",
        insertDataOption: "INSERT_ROWS",
        requestBody:{
            values:[[link, sender.username, date]],
        }
    });
    console.log(res.status); }
    catch(err){
        console.log(err);
    }

}

client.login(process.env.BOT_TOKEN);

client.on("messageCreate", (message) => {

    const containsKeyword = keyWords.some(keyword => message.content.includes(keyword));

    if(containsKeyword){

    if(message.author.bot){return;};

    const date = Date();
    writeSheet(message.content, message.author, date);
    console.log(`${message.author.username} added a new entry.`);
    message.reply({content: "Thank you for sending a reel suggestion!"});

    }

});