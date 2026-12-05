-- Agent Loading States is now available in SugarV Canvas.
update public.vault_ideas
set line_zh = '把交互组件拖进画布，搭建网页，也能加入搜索、规划、写作等 20 种 Agent 加载动效。',
    line_en = 'Build a web page with interactive components, including 20 agent loading animations for tasks such as searching, planning and writing.'
where url = 'https://works.sugarv.mom/sugarv-canvas/';

delete from public.vault_ideas
where url = 'https://works.sugarv.mom/agent-loading-states/';
