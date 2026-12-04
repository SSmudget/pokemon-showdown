'use strict';

const assert = require('./../../assert');
const common = require('./../../common');

let battle;

describe('Planet Orb', () => {
	afterEach(() => {
		battle.destroy();
	});

	it(`should cause Regigigas to revert to Regigigas-Primal on switch-in`, () => {
		battle = common.createBattle([[
			{ species: 'Wynaut', moves: ['sleeptalk'] },
			{ species: 'Regigigas', ability: 'slowstart', item: 'planetorb', moves: ['sleeptalk'] },
		], [
			{ species: 'Wynaut', moves: ['sleeptalk'] },
		]]);
		battle.makeChoices('switch 2', 'auto');
		const regigigas = battle.p1.active[0];
		assert.species(regigigas, 'Regigigas-Primal');
		assert.hasAbility(regigigas, 'syzygy');
	});

	it(`should cause a Regigigas that starts the battle to revert`, () => {
		battle = common.createBattle([[
			{ species: 'Regigigas', ability: 'slowstart', item: 'planetorb', moves: ['sleeptalk'] },
		], [
			{ species: 'Wynaut', moves: ['sleeptalk'] },
		]]);
		assert.species(battle.p1.active[0], 'Regigigas-Primal');
	});

	it(`should not be removable from Regigigas`, () => {
		battle = common.createBattle([[
			{ species: 'Regigigas', ability: 'slowstart', item: 'planetorb', moves: ['sleeptalk'] },
		], [
			{ species: 'Wynaut', moves: ['knockoff', 'trick'] },
		]]);
		battle.makeChoices('move sleeptalk', 'move knockoff');
		assert.holdsItem(battle.p1.active[0]);
		battle.makeChoices('move sleeptalk', 'move trick');
		assert.holdsItem(battle.p1.active[0]);
		assert.false.holdsItem(battle.p2.active[0]);
	});
});
