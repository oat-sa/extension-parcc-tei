/**
 * This program is free software; you can redistribute it and/or
 * modify it under the terms of the GNU General Public License
 * as published by the Free Software Foundation; under version 2
 * of the License (non-upgradable).
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 51 Franklin Street, Fifth Floor, Boston, MA  02110-1301, USA.
 *
 * Copyright (c) 2015-2017 Parcc, Inc.
 */


define([
    'require',
    'jquery',
    'lodash',
    'taoQtiItem/runner/qtiItemRunner',
    'taoQtiItem/portableElementRegistry/ciRegistry',
    'taoQtiItem/portableElementRegistry/provider/localManifestProvider',
    'taoQtiItem/qtiCreator/model/variables/ResponseDeclaration',
    'json!parccTei/test/samples/graphFunction.json'
], function (require, $, _, qtiItemRunner, ciRegistry, pciTestProvider, ResponseDeclaration, itemData){

    'use strict';

    var runner;
    var fixtureContainerId = 'item-container';
    var outsideContainerId = 'outside-container';

    //manually register the pci from its manifest
    pciTestProvider.addManifestPath(
        'graphFunctionInteraction',
        'parccTei/pciCreator/ims/graphFunctionInteraction/imsPciCreator.json');
    ciRegistry.resetProviders();
    ciRegistry.registerProvider(pciTestProvider.getModuleName());

    QUnit.module('Graph Function Interaction');

    QUnit.test('rendering', function (assert){
        const done = assert.async();

        var $container = $('#' + fixtureContainerId);
        assert.equal($container.length, 1, 'the item container exists');
        assert.equal($container.children().length, 0, 'the container has no children');

        runner = qtiItemRunner('qti', itemData)
            .on('render', function (){

                assert.equal($container.children().length, 1, 'the container a elements');
                assert.equal($container.children('.qti-item').length, 1, 'the container contains a the root element .qti-item');
                assert.equal($container.find('.qti-interaction').length, 1, 'the container contains an interaction .qti-interaction');
                assert.equal($container.find('.qti-interaction.qti-customInteraction').length, 1, 'the container contains a custom interaction');
                assert.equal($container.find('.qti-customInteraction .graphFunctionInteraction').length, 1, 'the custom interaction is a fraction model');

                runner.clear();
                done();
            })
            .on('error', function(error) {
                window.console.log(error);
                runner.clear();
                done();
            })
            .init()
            .render($container);
    });

    QUnit.test('response', function (assert){
        const done = assert.async();
        var response = {
            record : [
                {
                    name : 'functionGraphType',
                    base : {string : 'linear'}
                },
                {
                    name : 'points',
                    base : {string : '-2 -8,6 1'}
                }
            ]
        };

        var $container = $('#' + fixtureContainerId);
        assert.equal($container.length, 1, 'the item container exists');
        assert.equal($container.children().length, 0, 'the container has no children');

        runner = qtiItemRunner('qti', itemData)
            .on('render', function (){
                var interaction,
                    interactions = this._item.getInteractions();

                assert.equal(_.size(interactions), 1, 'one interaction');
                interaction = interactions[0];

                interaction.setResponse(response);
            })
            .on('responsechange', function (res){

                //if the state has been set, the response should have changed
                assert.ok(_.isPlainObject(res), 'response changed');
                assert.ok(_.isPlainObject(res.RESPONSE), 'response identifier ok');
                assert.deepEqual(res.RESPONSE, response, 'response set/get ok');
                runner.clear();
                done();
            })
            .on('error', function(error) {
                window.console.log(error);
                done();
            })
            .init()
            .render($container);

    });

    QUnit.test('state', function (assert){
        const done = assert.async();
        var response = {
            record : [
                {
                    name : 'functionGraphType',
                    base : {string : 'linear'}
                },
                {
                    name : 'points',
                    base : {string : '-2 -8,6 1'}
                }
            ]
        };
        var state = {RESPONSE : response};
        var $container = $('#' + fixtureContainerId);
        assert.equal($container.length, 1, 'the item container exists');
        assert.equal($container.children().length, 0, 'the container has no children');

        runner = qtiItemRunner('qti', itemData)
            .on('render', function (){
                assert.deepEqual(this.getState(), state, 'state set/get ok');

                runner.clear();
                done();
            })
            .on('error', function(error) {
                window.console.log(error);
                done();
            })
            .init()
            .render($container, { state: state });
    });

    QUnit.test('axis range changes preserve eligible points', function(assert){
        const done = assert.async();
        var $container = $('#' + fixtureContainerId);
        var $form = $('<div>').appendTo('#qunit-fixture');
        var response = {record: [
            {name: 'functionGraphType', base: {string: 'linear'}},
            {name: 'points', base: {string: '0 3,4 8'}}
        ]};

        function fail(error){
            assert.ok(false, String(error));
            runner.clear();
            done();
        }

        runner = qtiItemRunner('qti', itemData)
            .on('render', function(){
                var interaction = this._item.getInteractions()[0];
                require(['graphFunctionInteraction/creator/widget/states/Question'], function(Question){
                    var declaration = new ResponseDeclaration();
                    interaction.getResponseDeclaration = function(){ return declaration; };
                    interaction.prop('yAllowOuter', false);
                    Question.prototype.initForm.call({widget: {element: interaction, $form}});

                    var $xEnd = $form.find('[name=xEnd]');
                    var grid = $container.find('svg')[0];
                    $xEnd.one('change', function(){
                        assert.strictEqual($container.find('svg')[0], grid, 'typing does not rebuild the grid');

                        $xEnd.val('20')[0].dispatchEvent(new Event('change'));
                        assert.strictEqual(interaction.prop('xEnd'), 20, 'the new range is applied');
                        assert.deepEqual(interaction.getResponse(), response, 'expanding X keeps both points');
                        $xEnd.parent().find('.inc').click();
                        assert.equal(interaction.prop('xEnd'), 21, 'the spinner applies the new range');

                        $form.find('[name=yStart]').val('-3')[0].dispatchEvent(new Event('change'));
                        assert.deepEqual(interaction.getResponse(), response, 'both points fit the asymmetric Y range');
                        var firstPointX = $container.find('circle[r="8"]').first().attr('cx');
                        $form.find('[name=yEnd]').val('8')[0].dispatchEvent(new Event('change'));
                        var $points = $container.find('circle[r="8"]');
                        assert.equal($points.length, 1, 'the point on the forbidden border is removed');
                        assert.equal($points.attr('cx'), firstPointX, 'the other point stays');
                        assert.deepEqual(interaction.getResponse(), {base: null}, 'one point produces no graph response');
                        runner.clear();
                        done();
                    }).val('2').trigger('keyup');
                }, fail);
            })
            .on('error', fail)
            .init()
            .render($container, {state: {RESPONSE: response}});
    });

    QUnit.module('Visual test');

    QUnit.test('display and play', function(assert){
        const done = assert.async();
        var $container = $('#' + outsideContainerId);

        runner = qtiItemRunner('qti', itemData)
            .on('render', function(){
                assert.equal($container.children().length, 1, 'the container a elements');
                runner.clear();
                done();
            })
            .on('error', function(error) {
                window.console.log(error);
                done();
            })
            .init()
            .render($container);
    });

});
