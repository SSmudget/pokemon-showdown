'use strict';

const assert = require('./../../assert');
const common = require('./../../common');

let battle;

describe('Syzygy', () => {
	afterEach(() => {
		battle.destroy();
	});

	it(`should start with one planet`, () => {
		battle = common.createBattle([[
			{ species: 'Regigigas-Primal', ability: 'syzygy', item: 'planetorb', moves: ['sleeptalk'] },
		], [
			{ species: 'Wynaut', moves: ['sleeptalk'] },
		]]);
		assert.equal(battle.p1.active[0].m.planets, 1);
	});

	it(`should gain a planet at the end of each active turn, up to eight`, () => {
		battle = common.createBattle([[
			{ species: 'Regigigas-Primal', ability: 'syzygy', item: 'planetorb', moves: ['sleeptalk'] },
		], [
			{ species: 'Blissey', moves: ['sleeptalk'] },
		]]);
		const regigigas = battle.p1.active[0];
		for (let turn = 1; turn <= 10; turn++) {
			battle.makeChoices();
			assert.equal(regigigas.m.planets, Math.min(1 + turn, 8));
		}
	});

	it(`should keep its planets through a switch`, () => {
		battle = common.createBattle([[
			{ species: 'Regigigas-Primal', ability: 'syzygy', item: 'planetorb', moves: ['sleeptalk'] },
			{ species: 'Wynaut', moves: ['sleeptalk'] },
		], [
			{ species: 'Blissey', moves: ['sleeptalk'] },
		]]);
		const regigigas = battle.p1.active[0];
		battle.makeChoices();
		battle.makeChoices();
		assert.equal(regigigas.m.planets, 3);
		battle.makeChoices('switch 2', 'auto');
		battle.makeChoices('switch 2', 'auto');
		assert.equal(battle.p1.active[0], regigigas);
		assert.equal(regigigas.m.planets, 3);
	});

	it(`should keep its planets through the reversion of a Regigigas holding a Planet Orb`, () => {
		battle = common.createBattle([[
			{ species: 'Wynaut', moves: ['sleeptalk'] },
			{ species: 'Regigigas', ability: 'slowstart', item: 'planetorb', moves: ['sleeptalk'] },
		], [
			{ species: 'Blissey', moves: ['sleeptalk'] },
		]]);
		battle.makeChoices('switch 2', 'auto');
		const regigigas = battle.p1.active[0];
		assert.equal(regigigas.m.planets, 1);
		battle.makeChoices();
		assert.equal(regigigas.m.planets, 2);
	});

	it(`should raise damage by 5% per planet compared to not having the ability`, () => {
		const damageDealt = (ability, planets) => {
			battle = common.createBattle([[
				{ species: 'Regigigas-Primal', ability, item: 'planetorb', moves: ['tackle'] },
			], [
				{ species: 'Blissey', ability: 'naturalcure', moves: ['sleeptalk'] },
			]]);
			battle.randomizer = dmg => dmg;
			if (planets) battle.p1.active[0].m.planets = planets;
			const blissey = battle.p2.active[0];
			battle.makeChoices('move tackle', 'move sleeptalk');
			const damage = blissey.maxhp - blissey.hp;
			return damage;
		};
		const baseline = damageDealt('oblivious', 0);
		for (const planets of [1, 4, 8]) {
			const boosted = damageDealt('syzygy', planets);
			const expected = baseline * (1 + 0.05 * planets);
			assert(Math.abs(boosted - expected) <= 2, `${planets} planets: ${boosted} vs expected ${expected}`);
			assert(boosted > baseline);
		}
	});

	it(`should not lose its planets to Neutralizing Gas`, () => {
		const run = ability => {
			battle = common.createBattle([[
				{ species: 'Regigigas-Primal', ability, item: 'planetorb', moves: ['sleeptalk', 'tackle'] },
			], [
				{ species: 'Weezing', ability: 'neutralizinggas', moves: ['sleeptalk'] },
				{ species: 'Blissey', ability: 'naturalcure', moves: ['sleeptalk'] },
			]]);
			battle.randomizer = dmg => dmg;
			const regigigas = battle.p1.active[0];
			battle.makeChoices('move sleeptalk', 'move sleeptalk');
			const atSwitch = regigigas.m.planets;
			battle.makeChoices('move sleeptalk', 'switch 2');
			const planets = [];
			for (let i = 0; i < 3; i++) {
				battle.makeChoices('move sleeptalk', 'move sleeptalk');
				planets.push(regigigas.m.planets);
			}
			const blissey = battle.p2.active[0];
			const before = blissey.hp;
			battle.makeChoices('move tackle', 'move sleeptalk');
			return { atSwitch, planets, damage: before - blissey.hp };
		};
		const syzygy = run('syzygy');
		for (const planets of syzygy.planets) {
			assert(Number.isInteger(planets) && planets >= 1 && planets <= 8, `planets was ${planets}`);
		}
		assert(syzygy.planets[2] > (syzygy.atSwitch || 1), `${syzygy.planets[2]} after the gas left, ${syzygy.atSwitch} at the switch`);
		const baseline = run('oblivious');
		assert(syzygy.damage > baseline.damage, `${syzygy.damage} vs ${baseline.damage}`);
	});
});
