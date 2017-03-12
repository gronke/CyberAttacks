var path = require('path'),
    rmdir = require('rmdir'),
    gulp = require('gulp'),
    runSequence = require('run-sequence'),
    mergeStream = require('merge-stream');

    fs = require('fs'),
    gulpLoadPlugins = require('gulp-load-plugins');

var plugins = gulpLoadPlugins();

var config = {
  app: './app',
  tmp: './.tmp/dev',
  dist: './dist',
  build: './.tmp/build'
};

gulp.task('connect', function() {
  plugins.connect.server({
    host: '0.0.0.0',
    root: [config.tmp, config.app],
    port: process.env.CONNECT_PORT || 9000,
    livereload: true,
    debug: false
  });
});

gulp.task('clean:tmp', function () {
  return gulp.src(config.tmp, {
      read: false
    })
    .pipe(plugins.clean());
});

gulp.task('clean:dist', function () {
  return gulp.src(config.dist, {
      read: false
    })
    .pipe(plugins.clean());
});

gulp.task('upload', function() {
  return gulp.src(path.join(config.dist, '{,/**}/*'))
    .pipe(plugins.ghPages());
  });

gulp.task('deploy', function(done) {
  runSequence('build', 'upload', done);
});

gulp.task('watch', function () {

  gulp.watch([
    path.join(config.app, '/*.html'),
    path.join(config.app, '/elements/*.html'),
    path.join(config.app, '/elements/**/*.html'),
    path.join(config.app, '/images/**.{svg,png,jpg,ico}')
  ], ['html']);

  gulp.watch([
    path.join(config.app, '/styles/*.scss'),
    path.join(config.app, '/styles/**/*.scss'),
    path.join(config.app, '/styles/**/**/*.scss'),
    path.join(config.app, '/styles/**/**/**/*.scss')
  ], ['styles']);

});

gulp.task('styles', function() {
  return gulp.src(path.join(config.app, '/styles/*.scss'))
  .pipe(plugins.sourcemaps.init())
  .pipe(plugins.plumber({
    errorHandler: function(error) {
      plugins.util.log(
        plugins.util.colors.cyan('Plumber') + plugins.util.colors.red(' found unhandled error:\n'),
        error.toString()
      );
      this.emit('end');
    }
  }))
  .pipe(plugins.sass({
    includePaths: ['.', 'app/bower_components']
  }))
  .pipe(plugins.plumber.stop())
  .pipe(plugins.sourcemaps.write())
  .pipe(gulp.dest(path.join(config.tmp, '/styles')))
  .pipe(plugins.connect.reload());
});

gulp.task('html', function() {
  return gulp.src(path.join(config.app, '**.html'))
  .pipe(plugins.connect.reload());
});

gulp.task('copy:temp', function () {
  return gulp.src(config.tmp + '/{,/**}/*')
    .pipe(plugins.copy(config.dist, {
      prefix: 2
    }));
});

gulp.task('copy:bower', function () {
  return gulp.src([
      'polymer/polymer.html',
      'polymer/polymer-mini.html',
      'polymer/polymer-micro.html',
      'iron-ajax/*.html',
      'iron-flex-layout/iron-flex-layout.html',
      'iron-icons/*.html',
      'iron-icon/iron-icon.html',
      'iron-meta/iron-meta.html',
      'paper-button/paper-button.html',
      'paper-riple/paper-riple.html',
      'paper-dialog/paper-dialog.html',
      'paper-behaviours/*.html',
      'paper-progress/*.html',
      'paper-a11y-keys-behavior/*.html',
      'paper-styles/*.html',
      'promise-polyfill/*.{html,js}',
      'flexboxgrid-sass/dist/flexboxgrid.css'
    ].map((file) => path.join(config.app, 'bower_components', file)))
    .pipe(plugins.copy(config.dist, {
      prefix: 1
    }));
});

gulp.task('copy:assets', function () {
  return gulp.src([
      config.app + '{,/**}/*.{html,css,svg,png,ico,json}'
    ])
    .pipe(plugins.copy(config.dist, {
      prefix: 1
    }));
});

gulp.task('warmup', [
  'styles'
]);

gulp.task('build', function(done) {
  runSequence(
    'clean:tmp',
    'clean:dist',
    'styles',
    'copy:temp',
    'copy:bower',
    'copy:assets',
    done
  );
});

gulp.task('default', ['connect', 'warmup', 'watch']);
