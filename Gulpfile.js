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
    verbose: true
  });
});

gulp.task('watch', function () {

  gulp.watch([
    path.join(config.app, '/*.html'),
    path.join(config.app, '/elements/*.html'),
    path.join(config.app, '/elements/**/*.html'),
    path.join(config.app, '/images/**.{svg,png,jpg}')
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
  gulp.src(path.join(config.app, '**.html'))
  .pipe(plugins.connect.reload());
});

gulp.task('warmup', [
  'styles'
]);

gulp.task('default', ['connect', 'warmup', 'watch']);
