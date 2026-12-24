import { test } from 'node:test';
import assert from 'node:assert/strict';
import { travelAnswer } from '../src/content/concierge.ts';

const examples = {
  ru: ['Как доехать из аэропорта?', 'Как далеко вокзал?', 'На сколько человек квартира?'],
  en: ['How do I get from the airport?', 'How far is the train station?', 'How many guests can the apartment accommodate?'],
  it: ['Come arrivo dall’aeroporto?', 'Come arrivo in treno?', 'Quante persone può ospitare?'],
  de: ['Wie komme ich vom Flughafen?', 'Wie weit ist der Bahnhof?', 'Wie viele Gäste können übernachten?'],
  cs: ['Jak se dostanu z letiště?', 'Jak daleko je nádraží?', 'Pro kolik osob je apartmán?'],
  pl: ['Jak dojechać z lotniska?', 'Jak daleko jest dworzec?', 'Ile osób może pomieścić apartament?'],
};

for (const [language, [airport, station, capacity]] of Object.entries(examples)) {
  test(language + ' · airport, station and capacity', () => {
    const route = travelAnswer(airport, language);
    assert.match(route, /Lamezia Airlink.*Lamezia Terme Centrale.*Scalea–Santa Domenica Talao.*550/);
    const walk = travelAnswer(station, language);
    assert.match(walk, /550.*7.*11/);
    assert.doesNotMatch(walk, /Airlink/);
    assert.match(travelAnswer(capacity, language), /\b4\b/);
  });
}

test('do not infer travel or capacity from incidental letters', () => {
  for (const q of ['Is AC available?', 'availability', 'Kolik stojí noc?', 'Сколько стоит ночь?', 'Когда лучше поехать?', 'Какова цена поездки?', 'seasonal rates', 'air conditioning']) {
    assert.equal(travelAnswer(q, 'en'), undefined, q);
  }
});
