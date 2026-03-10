(function () {
  const e = React.createElement;
  const useMemo = React.useMemo;
  const useState = React.useState;

  const NOTES = {
    DISARMED: 'Door is unlocked. System is idle and ready.',
    ARMED: 'Door is locked. Motion will trigger an alarm.',
    ALARM: 'Alarm triggered. Manual intervention required.',
  };

  function App() {
    const [systemState, setSystemState] = useState('DISARMED');
    const [touchState, setTouchState] = useState('LOW');
    const [pirState, setPirState] = useState('LOW');
    const [servoAngle, setServoAngle] = useState(0);
    const [serialLog, setSerialLog] = useState([
      '=== Security System Initialized ===',
      '[STATUS] System Disarmed',
    ]);

    const stateClassName = useMemo(function () {
      return 'state-text ' + systemState.toLowerCase();
    }, [systemState]);

    function pushLog(line) {
      setSerialLog(function (previous) {
        return previous.concat(line).slice(-50);
      });
    }

    function toggleArmState() {
      setTouchState('HIGH');

      setSystemState(function (previous) {
        const next = previous === 'DISARMED' ? 'ARMED' : 'DISARMED';
        setServoAngle(next === 'ARMED' ? 90 : 0);
        pushLog(next === 'ARMED' ? '[SYSTEM] Armed' : '[SYSTEM] Disarmed');
        pushLog('[STATUS] System ' + next.charAt(0) + next.slice(1).toLowerCase());
        return next;
      });

      window.setTimeout(function () {
        setTouchState('LOW');
      }, 180);
    }

    function simulateMotion() {
      setPirState('HIGH');

      setSystemState(function (previous) {
        if (previous === 'ARMED') {
          pushLog('[ALERT] Motion Detected! Alarm Triggered!');
          pushLog('[STATUS] !!! ALARM ACTIVE !!!');
          return 'ALARM';
        }

        pushLog('[INFO] Motion detected while system is not armed.');
        pushLog('[STATUS] System ' + previous.charAt(0) + previous.slice(1).toLowerCase());
        return previous;
      });

      window.setTimeout(function () {
        setPirState('LOW');
      }, 250);
    }

    function resetAlarm() {
      setSystemState('DISARMED');
      setServoAngle(0);
      pushLog('[SYSTEM] Disarmed');
      pushLog('[STATUS] System Disarmed');
    }

    return e(
      'div',
      { className: 'page' },
      e(
        'header',
        { className: 'header-card' },
        e(
          'div',
          null,
          e('p', { className: 'eyebrow' }, 'MICRO SECURITY LAB'),
          e('h1', null, 'Smart Security Node Control Console'),
          e('p', { className: 'subtext' }, 'React mock UI for firmware behavior and demo workflows.')
        ),
        e('div', { className: 'connection-pill' }, 'Board Link: Simulated')
      ),
      e(
        'main',
        { className: 'layout-grid' },
        e(
          'section',
          { className: 'panel' },
          e('h2', null, 'System State'),
          e('p', { className: stateClassName }, systemState),
          e('p', { className: 'subtext' }, NOTES[systemState]),
          e(
            'div',
            { className: 'button-group' },
            e('button', { type: 'button', className: 'btn btn-primary', onClick: toggleArmState }, 'Touch Sensor Toggle'),
            e('button', { type: 'button', className: 'btn', onClick: simulateMotion }, 'Simulate PIR Motion'),
            e(
              'button',
              { type: 'button', className: 'btn', onClick: resetAlarm, disabled: systemState !== 'ALARM' },
              'Reset Alarm'
            )
          )
        ),
        e(
          'section',
          { className: 'panel' },
          e('h2', null, 'Telemetry'),
          e('div', { className: 'metric-row' }, e('span', null, 'Touch Input'), e('strong', null, touchState)),
          e('div', { className: 'metric-row' }, e('span', null, 'PIR Motion'), e('strong', null, pirState)),
          e('div', { className: 'metric-row' }, e('span', null, 'Servo Angle'), e('strong', null, servoAngle + '°')),
          e(
            'div',
            { className: 'metric-row' },
            e('span', null, 'Firmware Source'),
            e('strong', null, 'firmware/SmartSecurityNode.ino')
          )
        ),
        e(
          'section',
          { className: 'panel panel-wide' },
          e('h2', null, 'Serial Monitor'),
          e('pre', null, serialLog.join('\n'))
        )
      )
    );
  }

  ReactDOM.createRoot(document.getElementById('root')).render(e(App));
})();
