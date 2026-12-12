import http from "http";
import "dotenv/config.js";
import path from "path";
import fs from "fs";

const projectRoot = process.cwd();
const dataDirectory = path.join(projectRoot, "data");
const gamesFile = path.join(dataDirectory, "games.json");
const visitsFile = path.join(dataDirectory, "visits.json");
const logFile = path.join(projectRoot, "logs.txt");

function writeLog(method, url, status) {
  const logLine = `${method} ${url} - ${status}\n`;
  fs.appendFileSync(logFile, logLine, "utf8");
}

function sendJson(req, res, url, status, data) {
  writeLog(req.method, url, status);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(data));
}

function sendMethodError(req, res, url) {
  sendJson(req, res, url, 405, {
    error: `Bu yo'nalish uchun ${req.method} metodi ruxsat etilmagan!`,
  });
}

function readGames() {
  if (!fs.existsSync(gamesFile)) {
    return null;
  }

  const json = fs.readFileSync(gamesFile, "utf8");
  return JSON.parse(json);
}

function readVisits() {
  if (!fs.existsSync(visitsFile)) {
    return 0;
  }

  const json = fs.readFileSync(visitsFile, "utf8");
  const data = JSON.parse(json);
  return data.totalVisits;
}

function writeVisits(totalVisits) {
  fs.mkdirSync(dataDirectory, { recursive: true });
  fs.writeFileSync(
    visitsFile,
    JSON.stringify({ totalVisits }),
    "utf8"
  );
}

function getGamesStats(games) {
  let freeGames = 0;
  let totalRating = 0;
  let topGame = null;

  for (const game of games) {
    if (game.isFree) {
      freeGames = freeGames + 1;
    }

    totalRating = totalRating + game.rating;

    if (topGame === null || game.rating > topGame.rating) {
      topGame = game;
    }
  }

  let averageRating = 0;
  if (games.length > 0) {
    averageRating = totalRating / games.length;
    averageRating = Math.round(averageRating * 10) / 10;
  }

  return {
    totalGames: games.length,
    freeGames: freeGames,
    paidGames: games.length - freeGames,
    averageRating: averageRating,
    topGame: topGame ? topGame.title : null,
  };
}

const server = http.createServer((req, res) => {
  let url = req.url;

  if (url === "/games/") {
    url = "/games";
  }

  if (url === "/games/free/") {
    url = "/games/free";
  }

  if (url === "/games/stats/") {
    url = "/games/stats";
  }

  if (url === "/visits/") {
    url = "/visits";
  }

  if (url === "/favicon.ico") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (url === "/") {
    if (req.method !== "GET") {
      sendMethodError(req, res, url);
      return;
    }

    sendJson(req, res, url, 200, {
      service: "GameZone API",
      status: "running",
    });
    return;
  }

  if (url === "/games") {
    if (req.method !== "GET") {
      sendMethodError(req, res, url);
      return;
    }

    const games = readGames();
    if (games === null) {
      sendJson(req, res, url, 500, {
        error: "O'yinlar bazasi topilmadi!",
      });
      return;
    }

    sendJson(req, res, url, 200, {
      count: games.length,
      games: games,
    });
    return;
  }

  if (url === "/games/free") {
    if (req.method !== "GET") {
      sendMethodError(req, res, url);
      return;
    }

    const games = readGames();
    if (games === null) {
      sendJson(req, res, url, 500, {
        error: "O'yinlar bazasi topilmadi!",
      });
      return;
    }

    const freeGames = [];
    for (const game of games) {
      if (game.isFree) {
        freeGames.push(game);
      }
    }

    sendJson(req, res, url, 200, {
      count: freeGames.length,
      games: freeGames,
    });
    return;
  }

  if (url === "/games/stats") {
    if (req.method !== "GET") {
      sendMethodError(req, res, url);
      return;
    }

    const games = readGames();
    if (games === null) {
      sendJson(req, res, url, 500, {
        error: "O'yinlar bazasi topilmadi!",
      });
      return;
    }

    sendJson(req, res, url, 200, getGamesStats(games));
    return;
  }

  if (url === "/visits") {
    if (req.method === "GET") {
      sendJson(req, res, url, 200, {
        totalVisits: readVisits(),
      });
      return;
    }

    if (req.method === "POST") {
      const totalVisits = readVisits() + 1;
      writeVisits(totalVisits);
      sendJson(req, res, url, 201, {
        message: "Tashrif qayd etildi!",
        totalVisits: totalVisits,
      });
      return;
    }

    if (req.method === "DELETE") {
      writeVisits(0);
      sendJson(req, res, url, 200, {
        message: "Tashriflar tozalandi!",
        totalVisits: 0,
      });
      return;
    }

    sendMethodError(req, res, url);
    return;
  }

  sendJson(req, res, url, 404, {
    error: "Sahifa yoki yo'nalish topilmadi!",
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
