const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

const isProduction = process.env.NODE_ENV === 'production';

module.exports = {
  mode: isProduction ? 'production' : 'development',
  entry: {
    index: './src/scripts/index.js',
  },
  output: {
    filename: isProduction ? '[name].[contenthash].js' : '[name].bundle.js',
    path: path.resolve(__dirname, 'dist'),
    assetModuleFilename: 'images/[name][ext][query]',
    clean: true,
  },
  devtool: isProduction ? false : 'inline-source-map',
  devServer: {
    static: './dist',
  },
  plugins: [
    new HtmlWebpackPlugin({
      title: 'Another Password Generator',
      template: 'src/templates/index.html',
      minify: isProduction,
    }),
  ],
  optimization: {
    runtimeChunk: 'single',
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
        },
      },
    },
    usedExports: true,
    sideEffects: false,
  },
  module: {
    rules: [
      {
        test: /\.s[ac]ss$/i,
        use: [
          'style-loader',
          'css-loader',
          {
            loader: 'sass-loader',
            options: {
              api: 'modern-compiler',
            },
          },
        ],
      },
      {
        test: /\.(png|jpe?g|gif|svg|ico|xml|txt)$/i,
        type: 'asset/resource',
      },
      {
        test: /\.xml/,
        type: 'asset/resource',
        generator: {
          filename: 'sitemap.xml',
        },
      },
      {
        test: /\.txt/,
        type: 'asset/resource',
        generator: {
          filename: 'robots.txt',
        },
      },
    ],
  },
};
