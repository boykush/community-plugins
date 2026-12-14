/*
 * Copyright 2026 The Backstage Authors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import { screen } from '@testing-library/react';
import { renderInTestApp, TestApiProvider } from '@backstage/test-utils';
import { entityRouteRef } from '@backstage/plugin-catalog-react';
import {
  jsonRulesEngineCheckResultRenderer,
  TechInsightsApi,
  techInsightsApiRef,
} from '@backstage-community/plugin-tech-insights-react';
import { ScorecardsPage } from './ScorecardsPage';

const check = {
  id: 'hasOwner',
  type: 'json-rules-engine',
  name: 'Has an owner',
  description: 'The entity names an owner',
  factIds: ['entityOwnershipFactRetriever'],
};

const techInsightsApi: Partial<TechInsightsApi> = {
  getAllChecks: jest.fn().mockResolvedValue([check]),
  runBulkChecks: jest.fn().mockResolvedValue(
    Array.from({ length: 7 }, (_, i) => ({
      entity: `component:default/service-${i}`,
      results: [{ check, facts: {}, result: true }],
    })),
  ),
  getCheckResultRenderers: () => [jsonRulesEngineCheckResultRenderer],
  isCheckResultFailed: () => false,
};

const renderPage = (element: JSX.Element) =>
  renderInTestApp(
    <TestApiProvider apis={[[techInsightsApiRef, techInsightsApi]]}>
      {element}
    </TestApiProvider>,
    { mountedRoutes: { '/catalog/:namespace/:kind/:name': entityRouteRef } },
  );

describe('ScorecardsPage', () => {
  it('pages by 5 by default and by pageSize when given', async () => {
    const { unmount } = await renderPage(<ScorecardsPage />);
    expect((await screen.findAllByText('1-5 of 7'))[0]).toBeInTheDocument();
    unmount();

    await renderPage(<ScorecardsPage pageSize={6} />);
    expect((await screen.findAllByText('1-6 of 7'))[0]).toBeInTheDocument();
  });
});
