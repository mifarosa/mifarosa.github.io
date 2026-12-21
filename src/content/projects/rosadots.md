---
title: "Rosadots: Dots & Boxes"
subtitle: The paper game on your phone, with online play
period: "2026"
status: Beta
tags: [React Native, Expo, TypeScript, WebSocket, Mobile]
repo: https://github.com/mifarosa/rosadots
icon: /apps/rosadots.png
order: 12
---
The classic paper game of Dots and Boxes for iOS and Android. Take turns drawing lines; whoever closes the fourth side of a box owns it and plays again. Boards from 4x4 up to 12x12, light and dark themes, player colours and undo.

Play a friend on one phone, face a computer opponent at several levels, or play online with a room code or quick match. The online server is a small Node WebSocket service that checks every move with the same rules file as the app, and players can reconnect after a drop. The rules, the computer player and the network protocol are plain tested TypeScript.
