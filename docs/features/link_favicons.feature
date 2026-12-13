Feature: Hybrid Link Favicons
  As a site visitor
  I want each link card to display the destination website's favicon by default
  So that I can recognize platforms immediately while still allowing manual SVG icon overrides in Notion

  Scenario: Use automatic site favicon proxy when Notion Icon is unset
    Given a link to "https://www.youtube.com/@jesusdmedinac/" with no explicit Notion Icon
    When the link icon is resolved
    Then it uses the automatic favicon URL "/api/favicon?domain=youtube.com"
    And it provides "globe" as the fallback SVG icon

  Scenario: Preserve explicit Notion Icon as an SVG override
    Given a link to "https://github.com/jesusdmedinac" with explicit Notion Icon "github"
    When the link icon is resolved
    Then it renders the explicit "github" SVG icon instead of an automatic favicon

  Scenario: Fall back to mail SVG icon for mailto links
    Given a link to "mailto:hi@jesusdmedinac.com" with no explicit Notion Icon
    When the link icon is resolved
    Then it renders the "mail" SVG icon instead of requesting a web favicon

  Scenario: Render favicon with contrast container and error fallback in LinkCard
    Given a link card using an automatic favicon
    When the page renders
    Then the favicon image renders inside a high-contrast icon container with lazy loading
    And an image load error falls back cleanly to the inline SVG icon

  Scenario: Resolve native site favicon.svg before falling back to Google S2 service
    Given a request to "/api/favicon?domain=zora.jesusdmedinac.com"
    When the favicon endpoint resolves candidates
    Then it tries "https://zora.jesusdmedinac.com/favicon.svg" first
    And falls back to "https://www.google.com/s2/favicons?domain=zora.jesusdmedinac.com&sz=64" and "https://zora.jesusdmedinac.com/favicon.ico"
    And caches successful image responses at the edge
