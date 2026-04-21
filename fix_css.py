import sys

with open('/Users/tanvi/Downloads/dsa_tracker/styles.css', 'r') as f:
    lines = f.readlines()

new_lines = []
for i, line in enumerate(lines):
    if i == 3489:
        new_lines.append('}\n\n')
    
    if i >= 3490 and i < 3864:
        if line.startswith('  '):
            new_lines.append(line[2:])
        else:
            new_lines.append(line)
    elif i >= 3864:
        if line.startswith('  '):
            new_lines.append(line[2:])
        else:
            new_lines.append(line)
    elif i < 3489:
        new_lines.append(line)

# Handle the fact that we dedented the last media query too
# The original file had `@media (max-width: 1024px) {` at 3865 indented by 2.
# Now it's dedented.
# The very last line is `  }` which was indented by 2. Now it'll be `}`

with open('/Users/tanvi/Downloads/dsa_tracker/styles.css', 'w') as f:
    f.writelines(new_lines)
