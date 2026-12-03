#!/bin/bash

BASE_URL="${PDI_BOOK_URL:-https://luizedsilva.github.io/Livro-LTC}"

qrencode -o syntaxTree.png "${BASE_URL}/p5js/syntaxTree/"
qrencode -o er-af.png "${BASE_URL}/p5js/er-af/"
qrencode -o lr.png "${BASE_URL}/p5js/lr/"
qrencode -o cyk.png "${BASE_URL}/p5js/cyk/"
qrencode -o mt.png "${BASE_URL}/p5js/mt/"
qrencode -o mvs.png "${BASE_URL}/p5js/mvs/"
qrencode -o ativTree.png "${BASE_URL}/p5js/ativTree/"

qrencode -o bombeamento.png "${BASE_URL}/p5js/bombeamento/"
qrencode -o jsimples.png "https://luizedsilva.github.io/jsimples/"
