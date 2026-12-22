INSERT INTO users (username, display_name, email, department, status)
SELECT * FROM (
    SELECT 'admin' AS username, '示例管理员' AS display_name, 'admin@aurora.local' AS email, '平台研发部' AS department, 'ENABLED' AS status
    UNION ALL SELECT 'chenyu', '陈屿', 'chenyu@aurora.local', '前端体验组', 'ENABLED'
    UNION ALL SELECT 'linxia', '林夏', 'linxia@aurora.local', '服务端组', 'ENABLED'
    UNION ALL SELECT 'zhouning', '周宁', 'zhouning@aurora.local', '质量保障组', 'DISABLED'
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM users LIMIT 1);
