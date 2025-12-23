# Contributing to How the Grinches Stole Mafia 🎄

Thank you for your interest in contributing to our Christmas-themed Mafia game! We welcome contributions from developers of all skill levels.

## 🎯 **Ways to Contribute**

### **🐛 Bug Reports**
- Use the GitHub Issues tab to report bugs
- Include steps to reproduce the issue
- Mention your browser and device type
- Screenshots are helpful!

### **✨ Feature Requests**
- Suggest new roles (Mrs. Claus, Rudolph, Frosty, etc.)
- Propose gameplay improvements
- Request new sound effects or visual enhancements
- Ideas for mobile app or online multiplayer versions

### **🎨 Content Contributions**
- Add more Dr. Seuss-style elimination messages
- Create additional Christmas-themed role descriptions
- Suggest new sound effects or music
- Improve the visual design

### **💻 Code Contributions**
- Fix bugs or improve performance
- Add new features
- Improve mobile responsiveness
- Enhance accessibility

## 🛠 **Development Setup**

1. **Fork the Repository**
   ```bash
   git clone https://github.com/your-username/how-the-grinches-stole-mafia.git
   cd how-the-grinches-stole-mafia
   ```

2. **Open in Browser**
   - Simply open `index.html` in your browser
   - No build process or dependencies required!

3. **Make Changes**
   - Edit HTML, CSS, or JavaScript files
   - Test in multiple browsers if possible

4. **Test Your Changes**
   - Play through a complete game
   - Test different player counts and role combinations
   - Verify mobile responsiveness

## 📝 **Coding Guidelines**

### **JavaScript**
- Use vanilla JavaScript (no frameworks)
- Keep functions focused and well-named
- Add comments for complex logic
- Maintain the existing code style

### **CSS**
- Follow the Christmas village theme
- Use CSS custom properties for colors
- Ensure mobile responsiveness
- Test animations on slower devices

### **HTML**
- Keep semantic structure
- Maintain accessibility standards
- Use appropriate ARIA labels where needed

## 🎪 **Adding New Roles**

To add a new Christmas role:

1. **Update `roleDefinitions` in `script.js`:**
   ```javascript
   newRole: {
       name: 'Role Name',
       icon: '🎄', // or HTML img tag
       team: 'good', // 'good', 'evil', or 'neutral'
       description: 'Role description...',
       nightAction: true, // if role acts at night
       eliminationMessages: [
           "themed elimination message 1",
           "themed elimination message 2"
       ]
   }
   ```

2. **Add role logic** in appropriate game phase methods
3. **Update role distribution** in `calculateRoleDistribution()`
4. **Add to HTML forms** in `index.html`
5. **Test thoroughly** with different player counts

## 🎵 **Adding Sound Effects**

To add new sounds:

1. **Add sound method** in the sound system section
2. **Call `playSound('newSoundName')`** at appropriate game events
3. **Use Web Audio API** for consistency
4. **Keep sounds Christmas-themed**

## 📄 **Adding Elimination Messages**

1. **Edit `messages.txt`** to add new themed messages
2. **Update `getThemedEliminationMessage()`** in `script.js`
3. **Follow Dr. Seuss rhyming style**
4. **Test with different roles and scenarios**

## 🚀 **Submitting Changes**

1. **Create a Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Your Changes**
   - Follow the coding guidelines
   - Test thoroughly
   - Update documentation if needed

3. **Commit Your Changes**
   ```bash
   git add .
   git commit -m "Add: Brief description of your changes"
   ```

4. **Push to Your Fork**
   ```bash
   git push origin feature/your-feature-name
   ```

5. **Create a Pull Request**
   - Use the GitHub web interface
   - Describe your changes clearly
   - Reference any related issues

## 🎄 **Pull Request Guidelines**

### **Good Pull Requests:**
- ✅ Have a clear, descriptive title
- ✅ Include a detailed description of changes
- ✅ Are focused on a single feature or fix
- ✅ Include testing information
- ✅ Maintain the Christmas theme
- ✅ Don't break existing functionality

### **Before Submitting:**
- [ ] Test the game with multiple player counts
- [ ] Verify mobile responsiveness
- [ ] Check that sounds work properly
- [ ] Ensure all screens transition correctly
- [ ] Test role assignment and game flow

## 🎁 **Recognition**

Contributors will be recognized in:
- The main README.md file
- Release notes for significant contributions
- Special thanks in the game credits

## 🤔 **Questions?**

- Open an issue for questions about contributing
- Check existing issues and pull requests first
- Be respectful and constructive in all interactions

## 🎪 **Fun Ideas for Contributions**

- **New Roles**: Mrs. Claus (healer), Rudolph (investigator), Frosty (bodyguard)
- **Game Modes**: Speed rounds, mystery roles, team variants
- **Themes**: Halloween version, Easter version, general holiday themes
- **Features**: Spectator mode, game replay, statistics tracking
- **Mobile**: PWA support, touch gestures, mobile-specific UI
- **Accessibility**: Screen reader support, keyboard navigation, high contrast mode

Thank you for helping make Christmas gaming more magical! 🎄✨