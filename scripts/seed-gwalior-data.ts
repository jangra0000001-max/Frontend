import { config } from 'dotenv'
import { getDatabase, COLLECTIONS } from '../lib/mongodb'

config({ path: '.env.local' })

// Gwalior game data from pageProps
const gwaliorPageData = {
  pageProps: {
    data: [
      {
        gameName: "gwalior",
        result: 46,
        resultDate: "01-01-2025",
        createdAt: "2025-01-01T09:06:53.443Z"
      },
      {
        gameName: "gwalior",
        result: 22,
        resultDate: "02-01-2025",
        createdAt: "2025-01-02T09:02:32.599Z"
      },
      {
        gameName: "gwalior",
        result: 81,
        resultDate: "03-01-2025",
        createdAt: "2025-01-03T09:06:28.467Z"
      },
      {
        gameName: "gwalior",
        result: 20,
        resultDate: "04-01-2025",
        createdAt: "2025-01-04T09:01:09.005Z"
      },
      {
        gameName: "gwalior",
        result: 48,
        resultDate: "05-01-2025",
        createdAt: "2025-01-05T09:02:49.077Z"
      },
      {
        gameName: "gwalior",
        result: 18,
        resultDate: "06-01-2025",
        createdAt: "2025-01-06T09:03:28.400Z"
      },
      {
        gameName: "gwalior",
        result: 69,
        resultDate: "07-01-2025",
        createdAt: "2025-01-07T09:04:29.502Z"
      },
      {
        gameName: "gwalior",
        result: 26,
        resultDate: "08-01-2025",
        createdAt: "2025-01-08T09:02:40.994Z"
      },
      {
        gameName: "gwalior",
        result: 8,
        resultDate: "09-01-2025",
        createdAt: "2025-01-09T09:04:38.232Z"
      },
      {
        gameName: "gwalior",
        result: 95,
        resultDate: "10-01-2025",
        createdAt: "2025-01-10T09:07:09.773Z"
      },
      {
        gameName: "gwalior",
        result: 71,
        resultDate: "11-01-2025",
        createdAt: "2025-01-11T09:04:25.630Z"
      },
      {
        gameName: "gwalior",
        result: 69,
        resultDate: "12-01-2025",
        createdAt: "2025-01-12T09:05:02.917Z"
      },
      {
        gameName: "gwalior",
        result: 21,
        resultDate: "13-01-2025",
        createdAt: "2025-01-13T09:03:55.136Z"
      },
      {
        gameName: "gwalior",
        result: 15,
        resultDate: "14-01-2025",
        createdAt: "2025-01-14T09:03:15.895Z"
      },
      {
        gameName: "gwalior",
        result: 13,
        resultDate: "15-01-2025",
        createdAt: "2025-01-15T09:06:41.376Z"
      },
      {
        gameName: "gwalior",
        result: 3,
        resultDate: "16-01-2025",
        createdAt: "2025-01-16T09:06:51.516Z"
      },
      {
        gameName: "gwalior",
        result: 27,
        resultDate: "17-01-2025",
        createdAt: "2025-01-17T09:05:48.223Z"
      },
      {
        gameName: "gwalior",
        result: 95,
        resultDate: "18-01-2025",
        createdAt: "2025-01-18T09:04:24.123Z"
      },
      {
        gameName: "gwalior",
        result: 45,
        resultDate: "19-01-2025",
        createdAt: "2025-01-19T09:04:07.250Z"
      },
      {
        gameName: "gwalior",
        result: 19,
        resultDate: "20-01-2025",
        createdAt: "2025-01-20T09:04:29.062Z"
      },
      {
        gameName: "gwalior",
        result: 65,
        resultDate: "21-01-2025",
        createdAt: "2025-01-21T09:06:11.781Z"
      },
      {
        gameName: "gwalior",
        result: 70,
        resultDate: "22-01-2025",
        createdAt: "2025-01-22T09:05:51.294Z"
      },
      {
        gameName: "gwalior",
        result: 63,
        resultDate: "23-01-2025",
        createdAt: "2025-01-23T09:05:17.279Z"
      },
      {
        gameName: "gwalior",
        result: 17,
        resultDate: "24-01-2025",
        createdAt: "2025-01-24T09:04:17.106Z"
      },
      {
        gameName: "gwalior",
        result: 83,
        resultDate: "25-01-2025",
        createdAt: "2025-01-25T09:04:29.639Z"
      },
      {
        gameName: "gwalior",
        result: 61,
        resultDate: "26-01-2025",
        createdAt: "2025-01-26T09:06:12.435Z"
      },
      {
        gameName: "gwalior",
        result: 78,
        resultDate: "27-01-2025",
        createdAt: "2025-01-27T09:05:30.809Z"
      },
      {
        gameName: "gwalior",
        result: 12,
        resultDate: "28-01-2025",
        createdAt: "2025-01-28T09:04:14.438Z"
      },
      {
        gameName: "gwalior",
        result: 65,
        resultDate: "29-01-2025",
        createdAt: "2025-01-29T09:06:33.960Z"
      },
      {
        gameName: "gwalior",
        result: 91,
        resultDate: "30-01-2025",
        createdAt: "2025-01-30T09:02:58.796Z"
      },
      {
        gameName: "gwalior",
        result: 69,
        resultDate: "01-02-2025",
        createdAt: "2025-02-01T09:04:03.068Z"
      },
      {
        gameName: "gwalior",
        result: 2,
        resultDate: "02-02-2025",
        createdAt: "2025-02-02T09:06:19.974Z"
      },
      {
        gameName: "gwalior",
        result: 19,
        resultDate: "03-02-2025",
        createdAt: "2025-02-03T09:06:00.250Z"
      },
      {
        gameName: "gwalior",
        result: 81,
        resultDate: "04-02-2025",
        createdAt: "2025-02-04T09:03:03.230Z"
      },
      {
        gameName: "gwalior",
        result: 11,
        resultDate: "05-02-2025",
        createdAt: "2025-02-05T09:08:55.789Z"
      },
      {
        gameName: "gwalior",
        result: 42,
        resultDate: "06-02-2025",
        createdAt: "2025-02-06T09:04:56.922Z"
      },
      {
        gameName: "gwalior",
        result: 4,
        resultDate: "07-02-2025",
        createdAt: "2025-02-07T09:04:02.016Z"
      },
      {
        gameName: "gwalior",
        result: 48,
        resultDate: "08-02-2025",
        createdAt: "2025-02-08T09:07:35.676Z"
      },
      {
        gameName: "gwalior",
        result: 82,
        resultDate: "09-02-2025",
        createdAt: "2025-02-09T09:08:27.855Z"
      },
      {
        gameName: "gwalior",
        result: 53,
        resultDate: "10-02-2025",
        createdAt: "2025-02-10T09:07:44.412Z"
      },
      {
        gameName: "gwalior",
        result: 38,
        resultDate: "11-02-2025",
        createdAt: "2025-02-11T09:06:56.952Z"
      },
      {
        gameName: "gwalior",
        result: 25,
        resultDate: "12-02-2025",
        createdAt: "2025-02-12T09:35:53.990Z"
      },
      {
        gameName: "gwalior",
        result: 34,
        resultDate: "13-02-2025",
        createdAt: "2025-02-13T09:09:52.872Z"
      },
      {
        gameName: "gwalior",
        result: 6,
        resultDate: "14-02-2025",
        createdAt: "2025-02-14T09:09:14.641Z"
      },
      {
        gameName: "gwalior",
        result: 14,
        resultDate: "15-02-2025",
        createdAt: "2025-02-15T09:07:25.904Z"
      },
      {
        gameName: "gwalior",
        result: 52,
        resultDate: "16-02-2025",
        createdAt: "2025-02-16T09:08:34.274Z"
      },
      {
        gameName: "gwalior",
        result: 96,
        resultDate: "17-02-2025",
        createdAt: "2025-02-17T09:14:27.028Z"
      },
      {
        gameName: "gwalior",
        result: 95,
        resultDate: "18-02-2025",
        createdAt: "2025-02-18T09:09:40.989Z"
      },
      {
        gameName: "gwalior",
        result: 22,
        resultDate: "19-02-2025",
        createdAt: "2025-02-19T09:09:50.937Z"
      },
      {
        gameName: "gwalior",
        result: 89,
        resultDate: "20-02-2025",
        createdAt: "2025-02-20T09:10:04.754Z"
      },
      {
        gameName: "gwalior",
        result: 61,
        resultDate: "21-02-2025",
        createdAt: "2025-02-21T09:11:44.536Z"
      },
      {
        gameName: "gwalior",
        result: 38,
        resultDate: "22-02-2025",
        createdAt: "2025-02-22T09:06:56.612Z"
      },
      {
        gameName: "gwalior",
        result: 51,
        resultDate: "23-02-2025",
        createdAt: "2025-02-23T09:14:46.643Z"
      },
      {
        gameName: "gwalior",
        result: 71,
        resultDate: "24-02-2025",
        createdAt: "2025-02-24T09:06:45.086Z"
      },
      {
        gameName: "gwalior",
        result: 39,
        resultDate: "25-02-2025",
        createdAt: "2025-02-25T09:07:32.326Z"
      },
      {
        gameName: "gwalior",
        result: 70,
        resultDate: "26-02-2025",
        createdAt: "2025-02-26T09:04:39.220Z"
      },
      {
        gameName: "gwalior",
        result: 95,
        resultDate: "27-02-2025",
        createdAt: "2025-02-27T09:06:51.910Z"
      },
      {
        gameName: "gwalior",
        result: 61,
        resultDate: "01-03-2025",
        createdAt: "2025-03-01T09:08:33.763Z"
      },
      {
        gameName: "gwalior",
        result: 51,
        resultDate: "02-03-2025",
        createdAt: "2025-03-02T09:08:27.156Z"
      },
      {
        gameName: "gwalior",
        result: 49,
        resultDate: "03-03-2025",
        createdAt: "2025-03-03T09:08:27.180Z"
      },
      {
        gameName: "gwalior",
        result: 47,
        resultDate: "04-03-2025",
        createdAt: "2025-03-04T09:08:38.525Z"
      },
      {
        gameName: "gwalior",
        result: 38,
        resultDate: "05-03-2025",
        createdAt: "2025-03-05T09:08:46.955Z"
      },
      {
        gameName: "gwalior",
        result: 8,
        resultDate: "06-03-2025",
        createdAt: "2025-03-06T09:08:45.085Z"
      },
      {
        gameName: "gwalior",
        result: 25,
        resultDate: "07-03-2025",
        createdAt: "2025-03-07T09:07:05.668Z"
      },
      {
        gameName: "gwalior",
        result: 94,
        resultDate: "08-03-2025",
        createdAt: "2025-03-08T09:06:12.669Z"
      },
      {
        gameName: "gwalior",
        result: 89,
        resultDate: "09-03-2025",
        createdAt: "2025-03-09T09:08:43.302Z"
      },
      {
        gameName: "gwalior",
        result: 75,
        resultDate: "10-03-2025",
        createdAt: "2025-03-10T09:08:06.537Z"
      },
      {
        gameName: "gwalior",
        result: 97,
        resultDate: "11-03-2025",
        createdAt: "2025-03-11T09:07:00.483Z"
      },
      {
        gameName: "gwalior",
        result: 84,
        resultDate: "12-03-2025",
        createdAt: "2025-03-12T09:07:48.019Z"
      },
      {
        gameName: "gwalior",
        result: 3,
        resultDate: "13-03-2025",
        createdAt: "2025-03-13T09:06:14.583Z"
      },
      {
        gameName: "gwalior",
        result: 23,
        resultDate: "14-03-2025",
        createdAt: "2025-03-14T09:08:56.133Z"
      },
      {
        gameName: "gwalior",
        result: 51,
        resultDate: "15-03-2025",
        createdAt: "2025-03-15T09:07:53.139Z"
      },
      {
        gameName: "gwalior",
        result: 67,
        resultDate: "16-03-2025",
        createdAt: "2025-03-16T09:08:01.878Z"
      },
      {
        gameName: "gwalior",
        result: 66,
        resultDate: "17-03-2025",
        createdAt: "2025-03-17T09:08:06.054Z"
      },
      {
        gameName: "gwalior",
        result: 10,
        resultDate: "18-03-2025",
        createdAt: "2025-03-18T09:07:03.279Z"
      },
      {
        gameName: "gwalior",
        result: 18,
        resultDate: "19-03-2025",
        createdAt: "2025-03-19T09:09:04.097Z"
      },
      {
        gameName: "gwalior",
        result: 49,
        resultDate: "20-03-2025",
        createdAt: "2025-03-20T09:09:30.412Z"
      },
      {
        gameName: "gwalior",
        result: 27,
        resultDate: "21-03-2025",
        createdAt: "2025-03-21T09:08:02.990Z"
      },
      {
        gameName: "gwalior",
        result: 35,
        resultDate: "22-03-2025",
        createdAt: "2025-03-22T09:07:13.050Z"
      },
      {
        gameName: "gwalior",
        result: 41,
        resultDate: "23-03-2025",
        createdAt: "2025-03-23T09:07:23.442Z"
      },
      {
        gameName: "gwalior",
        result: 24,
        resultDate: "24-03-2025",
        createdAt: "2025-03-24T09:08:59.466Z"
      },
      {
        gameName: "gwalior",
        result: 67,
        resultDate: "25-03-2025",
        createdAt: "2025-03-25T09:08:36.852Z"
      },
      {
        gameName: "gwalior",
        result: 36,
        resultDate: "26-03-2025",
        createdAt: "2025-03-26T09:09:37.421Z"
      },
      {
        gameName: "gwalior",
        result: 68,
        resultDate: "27-03-2025",
        createdAt: "2025-03-27T09:05:29.215Z"
      },
      {
        gameName: "gwalior",
        result: 99,
        resultDate: "28-03-2025",
        createdAt: "2025-03-28T09:06:44.411Z"
      },
      {
        gameName: "gwalior",
        result: 32,
        resultDate: "29-03-2025",
        createdAt: "2025-03-29T09:07:23.577Z"
      },
      {
        gameName: "gwalior",
        result: 84,
        resultDate: "30-03-2025",
        createdAt: "2025-03-30T09:08:14.384Z"
      },
      {
        gameName: "gwalior",
        result: 12,
        resultDate: "01-04-2025",
        createdAt: "2025-04-01T09:07:42.295Z"
      },
      {
        gameName: "gwalior",
        result: 85,
        resultDate: "02-04-2025",
        createdAt: "2025-04-02T09:07:18.495Z"
      },
      {
        gameName: "gwalior",
        result: 41,
        resultDate: "03-04-2025",
        createdAt: "2025-04-03T09:05:18.465Z"
      },
      {
        gameName: "gwalior",
        result: 98,
        resultDate: "04-04-2025",
        createdAt: "2025-04-04T09:07:57.022Z"
      },
      {
        gameName: "gwalior",
        result: 44,
        resultDate: "05-04-2025",
        createdAt: "2025-04-05T09:10:27.185Z"
      },
      {
        gameName: "gwalior",
        result: 34,
        resultDate: "06-04-2025",
        createdAt: "2025-04-06T09:09:47.275Z"
      },
      {
        gameName: "gwalior",
        result: 22,
        resultDate: "07-04-2025",
        createdAt: "2025-04-07T09:07:19.592Z"
      },
      {
        gameName: "gwalior",
        result: 74,
        resultDate: "08-04-2025",
        createdAt: "2025-04-08T09:07:36.424Z"
      },
      {
        gameName: "gwalior",
        result: 28,
        resultDate: "09-04-2025",
        createdAt: "2025-04-09T09:06:55.226Z"
      },
      {
        gameName: "gwalior",
        result: 86,
        resultDate: "10-04-2025",
        createdAt: "2025-04-10T09:06:35.705Z"
      },
      {
        gameName: "gwalior",
        result: 6,
        resultDate: "11-04-2025",
        createdAt: "2025-04-11T09:07:47.873Z"
      },
      {
        gameName: "gwalior",
        result: 27,
        resultDate: "12-04-2025",
        createdAt: "2025-04-12T09:09:03.872Z"
      },
      {
        gameName: "gwalior",
        result: 21,
        resultDate: "13-04-2025",
        createdAt: "2025-04-13T09:06:58.820Z"
      },
      {
        gameName: "gwalior",
        result: 86,
        resultDate: "14-04-2025",
        createdAt: "2025-04-14T09:07:21.323Z"
      },
      {
        gameName: "gwalior",
        result: 80,
        resultDate: "15-04-2025",
        createdAt: "2025-04-15T09:11:55.123Z"
      },
      {
        gameName: "gwalior",
        result: 25,
        resultDate: "16-04-2025",
        createdAt: "2025-04-16T09:07:56.548Z"
      },
      {
        gameName: "gwalior",
        result: 16,
        resultDate: "17-04-2025",
        createdAt: "2025-04-17T09:06:03.439Z"
      },
      {
        gameName: "gwalior",
        result: 36,
        resultDate: "18-04-2025",
        createdAt: "2025-04-18T09:08:17.209Z"
      },
      {
        gameName: "gwalior",
        result: 95,
        resultDate: "19-04-2025",
        createdAt: "2025-04-19T09:07:06.738Z"
      },
      {
        gameName: "gwalior",
        result: 3,
        resultDate: "20-04-2025",
        createdAt: "2025-04-20T09:07:35.978Z"
      },
      {
        gameName: "gwalior",
        result: 51,
        resultDate: "21-04-2025",
        createdAt: "2025-04-21T09:10:47.315Z"
      },
      {
        gameName: "gwalior",
        result: 32,
        resultDate: "22-04-2025",
        createdAt: "2025-04-22T09:07:00.515Z"
      },
      {
        gameName: "gwalior",
        result: 81,
        resultDate: "23-04-2025",
        createdAt: "2025-04-23T09:09:22.555Z"
      },
      {
        gameName: "gwalior",
        result: 7,
        resultDate: "24-04-2025",
        createdAt: "2025-04-24T09:07:06.462Z"
      },
      {
        gameName: "gwalior",
        result: 92,
        resultDate: "25-04-2025",
        createdAt: "2025-04-25T09:09:27.558Z"
      },
      {
        gameName: "gwalior",
        result: 58,
        resultDate: "26-04-2025",
        createdAt: "2025-04-26T09:07:15.528Z"
      },
      {
        gameName: "gwalior",
        result: 91,
        resultDate: "27-04-2025",
        createdAt: "2025-04-27T09:05:56.138Z"
      },
      {
        gameName: "gwalior",
        result: 85,
        resultDate: "28-04-2025",
        createdAt: "2025-04-28T09:06:28.211Z"
      },
      {
        gameName: "gwalior",
        result: 88,
        resultDate: "29-04-2025",
        createdAt: "2025-04-29T09:06:23.354Z"
      },
      {
        gameName: "gwalior",
        result: 69,
        resultDate: "01-05-2025",
        createdAt: "2025-05-01T09:07:31.088Z"
      },
      {
        gameName: "gwalior",
        result: 4,
        resultDate: "02-05-2025",
        createdAt: "2025-05-02T09:06:39.066Z"
      },
      {
        gameName: "gwalior",
        result: 58,
        resultDate: "03-05-2025",
        createdAt: "2025-05-03T09:08:30.841Z"
      },
      {
        gameName: "gwalior",
        result: 97,
        resultDate: "04-05-2025",
        createdAt: "2025-05-04T09:08:11.632Z"
      },
      {
        gameName: "gwalior",
        result: 50,
        resultDate: "05-05-2025",
        createdAt: "2025-05-05T09:08:03.932Z"
      },
      {
        gameName: "gwalior",
        result: 41,
        resultDate: "06-05-2025",
        createdAt: "2025-05-06T09:06:47.132Z"
      },
      {
        gameName: "gwalior",
        result: 14,
        resultDate: "07-05-2025",
        createdAt: "2025-05-07T09:06:35.978Z"
      },
      {
        gameName: "gwalior",
        result: 70,
        resultDate: "08-05-2025",
        createdAt: "2025-05-08T09:09:58.318Z"
      },
      {
        gameName: "gwalior",
        result: 44,
        resultDate: "09-05-2025",
        createdAt: "2025-05-09T09:06:38.361Z"
      },
      {
        gameName: "gwalior",
        result: 52,
        resultDate: "10-05-2025",
        createdAt: "2025-05-10T09:06:52.289Z"
      },
      {
        gameName: "gwalior",
        result: 95,
        resultDate: "11-05-2025",
        createdAt: "2025-05-11T09:06:10.553Z"
      },
      {
        gameName: "gwalior",
        result: 30,
        resultDate: "12-05-2025",
        createdAt: "2025-05-12T09:06:25.150Z"
      },
      {
        gameName: "gwalior",
        result: 97,
        resultDate: "13-05-2025",
        createdAt: "2025-05-13T09:08:45.480Z"
      },
      {
        gameName: "gwalior",
        result: 17,
        resultDate: "14-05-2025",
        createdAt: "2025-05-14T09:11:05.614Z"
      },
      {
        gameName: "gwalior",
        result: 60,
        resultDate: "15-05-2025",
        createdAt: "2025-05-15T09:09:08.921Z"
      },
      {
        gameName: "gwalior",
        result: 45,
        resultDate: "16-05-2025",
        createdAt: "2025-05-16T09:43:39.305Z"
      },
      {
        gameName: "gwalior",
        result: 9,
        resultDate: "17-05-2025",
        createdAt: "2025-05-17T09:10:53.707Z"
      },
      {
        gameName: "gwalior",
        result: 68,
        resultDate: "18-05-2025",
        createdAt: "2025-05-18T09:06:34.967Z"
      },
      {
        gameName: "gwalior",
        result: 96,
        resultDate: "19-05-2025",
        createdAt: "2025-05-19T09:11:28.207Z"
      },
      {
        gameName: "gwalior",
        result: 68,
        resultDate: "20-05-2025",
        createdAt: "2025-05-20T09:07:06.453Z"
      },
      {
        gameName: "gwalior",
        result: 75,
        resultDate: "21-05-2025",
        createdAt: "2025-05-21T09:08:41.627Z"
      },
      {
        gameName: "gwalior",
        result: 12,
        resultDate: "22-05-2025",
        createdAt: "2025-05-22T09:08:15.179Z"
      },
      {
        gameName: "gwalior",
        result: 48,
        resultDate: "23-05-2025",
        createdAt: "2025-05-23T09:11:35.240Z"
      },
      {
        gameName: "gwalior",
        result: 10,
        resultDate: "24-05-2025",
        createdAt: "2025-05-24T09:09:33.511Z"
      },
      {
        gameName: "gwalior",
        result: 14,
        resultDate: "25-05-2025",
        createdAt: "2025-05-25T09:08:41.179Z"
      },
      {
        gameName: "gwalior",
        result: 96,
        resultDate: "26-05-2025",
        createdAt: "2025-05-26T09:07:58.242Z"
      },
      {
        gameName: "gwalior",
        result: 24,
        resultDate: "27-05-2025",
        createdAt: "2025-05-27T09:07:55.522Z"
      },
      {
        gameName: "gwalior",
        result: 21,
        resultDate: "28-05-2025",
        createdAt: "2025-05-28T09:07:55.321Z"
      },
      {
        gameName: "gwalior",
        result: 91,
        resultDate: "29-05-2025",
        createdAt: "2025-05-29T09:07:58.308Z"
      },
      {
        gameName: "gwalior",
        result: 39,
        resultDate: "30-05-2025",
        createdAt: "2025-05-30T09:06:33.886Z"
      },
      {
        gameName: "gwalior",
        result: 92,
        resultDate: "01-06-2025",
        createdAt: "2025-06-01T09:06:39.954Z"
      },
      {
        gameName: "gwalior",
        result: 28,
        resultDate: "02-06-2025",
        createdAt: "2025-06-02T09:06:56.689Z"
      },
      {
        gameName: "gwalior",
        result: 61,
        resultDate: "03-06-2025",
        createdAt: "2025-06-03T09:10:36.122Z"
      },
      {
        gameName: "gwalior",
        result: 22,
        resultDate: "04-06-2025",
        createdAt: "2025-06-04T09:05:44.163Z"
      },
      {
        gameName: "gwalior",
        result: 7,
        resultDate: "05-06-2025",
        createdAt: "2025-06-05T09:08:01.281Z"
      },
      {
        gameName: "gwalior",
        result: 97,
        resultDate: "06-06-2025",
        createdAt: "2025-06-06T09:07:29.397Z"
      },
      {
        gameName: "gwalior",
        result: 47,
        resultDate: "07-06-2025",
        createdAt: "2025-06-07T09:04:20.296Z"
      },
      {
        gameName: "gwalior",
        result: 21,
        resultDate: "08-06-2025",
        createdAt: "2025-06-08T09:07:46.038Z"
      },
      {
        gameName: "gwalior",
        result: 16,
        resultDate: "09-06-2025",
        createdAt: "2025-06-09T09:05:56.523Z"
      },
      {
        gameName: "gwalior",
        result: 8,
        resultDate: "10-06-2025",
        createdAt: "2025-06-10T09:15:07.404Z"
      },
      {
        gameName: "gwalior",
        result: 51,
        resultDate: "11-06-2025",
        createdAt: "2025-06-11T09:09:39.157Z"
      },
      {
        gameName: "gwalior",
        result: 96,
        resultDate: "12-06-2025",
        createdAt: "2025-06-12T09:07:53.554Z"
      },
      {
        gameName: "gwalior",
        result: 1,
        resultDate: "13-06-2025",
        createdAt: "2025-06-13T09:08:42.043Z"
      },
      {
        gameName: "gwalior",
        result: 35,
        resultDate: "14-06-2025",
        createdAt: "2025-06-14T09:07:58.814Z"
      },
      {
        gameName: "gwalior",
        result: 97,
        resultDate: "15-06-2025",
        createdAt: "2025-06-15T09:08:00.166Z"
      },
      {
        gameName: "gwalior",
        result: 34,
        resultDate: "16-06-2025",
        createdAt: "2025-06-16T09:07:56.671Z"
      },
      {
        gameName: "gwalior",
        result: 38,
        resultDate: "17-06-2025",
        createdAt: "2025-06-17T09:08:05.918Z"
      },
      {
        gameName: "gwalior",
        result: 4,
        resultDate: "18-06-2025",
        createdAt: "2025-06-18T09:05:39.040Z"
      },
      {
        gameName: "gwalior",
        result: 28,
        resultDate: "19-06-2025",
        createdAt: "2025-06-19T09:10:09.996Z"
      },
      {
        gameName: "gwalior",
        result: 59,
        resultDate: "20-06-2025",
        createdAt: "2025-06-20T09:07:43.135Z"
      },
      {
        gameName: "gwalior",
        result: 82,
        resultDate: "21-06-2025",
        createdAt: "2025-06-21T09:07:40.511Z"
      },
      {
        gameName: "gwalior",
        result: 91,
        resultDate: "22-06-2025",
        createdAt: "2025-06-22T09:09:25.788Z"
      },
      {
        gameName: "gwalior",
        result: 80,
        resultDate: "23-06-2025",
        createdAt: "2025-06-23T09:07:47.629Z"
      },
      {
        gameName: "gwalior",
        result: 16,
        resultDate: "24-06-2025",
        createdAt: "2025-06-24T09:04:54.638Z"
      },
      {
        gameName: "gwalior",
        result: 14,
        resultDate: "25-06-2025",
        createdAt: "2025-06-25T09:06:31.303Z"
      },
      {
        gameName: "gwalior",
        result: 27,
        resultDate: "26-06-2025",
        createdAt: "2025-06-26T09:06:41.870Z"
      },
      {
        gameName: "gwalior",
        result: 44,
        resultDate: "27-06-2025",
        createdAt: "2025-06-27T09:09:25.082Z"
      },
      {
        gameName: "gwalior",
        result: 6,
        resultDate: "28-06-2025",
        createdAt: "2025-06-28T09:08:09.364Z"
      },
      {
        gameName: "gwalior",
        result: 27,
        resultDate: "29-06-2025",
        createdAt: "2025-06-29T09:07:02.734Z"
      },
      {
        gameName: "gwalior",
        result: 76,
        resultDate: "01-07-2025",
        createdAt: "2025-07-01T09:07:48.752Z"
      },
      {
        gameName: "gwalior",
        result: 13,
        resultDate: "02-07-2025",
        createdAt: "2025-07-02T09:07:54.579Z"
      },
      {
        gameName: "gwalior",
        result: 95,
        resultDate: "03-07-2025",
        createdAt: "2025-07-03T09:07:26.252Z"
      },
      {
        gameName: "gwalior",
        result: 21,
        resultDate: "04-07-2025",
        createdAt: "2025-07-04T09:06:22.414Z"
      },
      {
        gameName: "gwalior",
        result: 42,
        resultDate: "05-07-2025",
        createdAt: "2025-07-05T09:10:30.095Z"
      },
      {
        gameName: "gwalior",
        result: 4,
        resultDate: "06-07-2025",
        createdAt: "2025-07-06T09:07:10.817Z"
      },
      {
        gameName: "gwalior",
        result: 31,
        resultDate: "07-07-2025",
        createdAt: "2025-07-07T09:08:20.277Z"
      },
      {
        gameName: "gwalior",
        result: 23,
        resultDate: "08-07-2025",
        createdAt: "2025-07-08T09:08:16.277Z"
      },
      {
        gameName: "gwalior",
        result: 61,
        resultDate: "09-07-2025",
        createdAt: "2025-07-09T09:07:54.300Z"
      },
      {
        gameName: "gwalior",
        result: 5,
        resultDate: "10-07-2025",
        createdAt: "2025-07-10T09:11:19.557Z"
      },
      {
        gameName: "gwalior",
        result: 13,
        resultDate: "11-07-2025",
        createdAt: "2025-07-11T09:08:45.630Z"
      },
      {
        gameName: "gwalior",
        result: 43,
        resultDate: "12-07-2025",
        createdAt: "2025-07-12T09:09:24.349Z"
      },
      {
        gameName: "gwalior",
        result: 97,
        resultDate: "13-07-2025",
        createdAt: "2025-07-13T09:07:12.663Z"
      },
      {
        gameName: "gwalior",
        result: 79,
        resultDate: "14-07-2025",
        createdAt: "2025-07-14T09:09:51.383Z"
      },
      {
        gameName: "gwalior",
        result: 22,
        resultDate: "15-07-2025",
        createdAt: "2025-07-15T09:09:15.137Z"
      },
      {
        gameName: "gwalior",
        result: 1,
        resultDate: "16-07-2025",
        createdAt: "2025-07-16T09:08:36.211Z"
      },
      {
        gameName: "gwalior",
        result: 29,
        resultDate: "17-07-2025",
        createdAt: "2025-07-17T09:12:10.354Z"
      },
      {
        gameName: "gwalior",
        result: 38,
        resultDate: "18-07-2025",
        createdAt: "2025-07-18T09:08:13.104Z"
      },
      {
        gameName: "gwalior",
        result: 86,
        resultDate: "19-07-2025",
        createdAt: "2025-07-19T09:08:06.822Z"
      },
      {
        gameName: "gwalior",
        result: 84,
        resultDate: "20-07-2025",
        createdAt: "2025-07-20T09:06:26.087Z"
      },
      {
        gameName: "gwalior",
        result: 12,
        resultDate: "21-07-2025",
        createdAt: "2025-07-21T09:12:51.566Z"
      },
      {
        gameName: "gwalior",
        result: 41,
        resultDate: "22-07-2025",
        createdAt: "2025-07-22T09:09:12.311Z"
      },
      {
        gameName: "gwalior",
        result: 40,
        resultDate: "23-07-2025",
        createdAt: "2025-07-23T09:06:24.398Z"
      },
      {
        gameName: "gwalior",
        result: 11,
        resultDate: "24-07-2025",
        createdAt: "2025-07-24T09:08:32.474Z"
      },
      {
        gameName: "gwalior",
        result: 85,
        resultDate: "25-07-2025",
        createdAt: "2025-07-25T09:08:31.865Z"
      },
      {
        gameName: "gwalior",
        result: 12,
        resultDate: "26-07-2025",
        createdAt: "2025-07-26T09:07:48.770Z"
      },
      {
        gameName: "gwalior",
        result: 20,
        resultDate: "27-07-2025",
        createdAt: "2025-07-27T09:09:15.416Z"
      },
      {
        gameName: "gwalior",
        result: 38,
        resultDate: "28-07-2025",
        createdAt: "2025-07-28T09:06:39.834Z"
      },
      {
        gameName: "gwalior",
        result: 76,
        resultDate: "29-07-2025",
        createdAt: "2025-07-29T09:08:21.814Z"
      },
      {
        gameName: "gwalior",
        result: 65,
        resultDate: "30-07-2025",
        createdAt: "2025-07-30T09:09:53.768Z"
      },
      {
        gameName: "gwalior",
        result: 41,
        resultDate: "01-08-2025",
        createdAt: "2025-08-01T09:08:15.620Z"
      },
      {
        gameName: "gwalior",
        result: 81,
        resultDate: "02-08-2025",
        createdAt: "2025-08-02T09:07:59.715Z"
      },
      {
        gameName: "gwalior",
        result: 86,
        resultDate: "03-08-2025",
        createdAt: "2025-08-03T09:09:51.316Z"
      },
      {
        gameName: "gwalior",
        result: 54,
        resultDate: "04-08-2025",
        createdAt: "2025-08-04T09:07:56.388Z"
      },
      {
        gameName: "gwalior",
        result: 94,
        resultDate: "05-08-2025",
        createdAt: "2025-08-05T09:07:37.177Z"
      },
      {
        gameName: "gwalior",
        result: 39,
        resultDate: "06-08-2025",
        createdAt: "2025-08-06T09:10:18.518Z"
      },
      {
        gameName: "gwalior",
        result: 6,
        resultDate: "07-08-2025",
        createdAt: "2025-08-07T09:09:05.150Z"
      },
      {
        gameName: "gwalior",
        result: 75,
        resultDate: "08-08-2025",
        createdAt: "2025-08-08T09:07:30.144Z"
      },
      {
        gameName: "gwalior",
        result: 35,
        resultDate: "09-08-2025",
        createdAt: "2025-08-09T09:06:57.288Z"
      },
      {
        gameName: "gwalior",
        result: 66,
        resultDate: "10-08-2025",
        createdAt: "2025-08-10T09:08:59.512Z"
      },
      {
        gameName: "gwalior",
        result: 81,
        resultDate: "11-08-2025",
        createdAt: "2025-08-11T09:09:09.175Z"
      },
      {
        gameName: "gwalior",
        result: 33,
        resultDate: "12-08-2025",
        createdAt: "2025-08-12T09:09:03.648Z"
      },
      {
        gameName: "gwalior",
        result: 71,
        resultDate: "13-08-2025",
        createdAt: "2025-08-13T09:08:15.048Z"
      },
      {
        gameName: "gwalior",
        result: 70,
        resultDate: "14-08-2025",
        createdAt: "2025-08-14T09:07:06.745Z"
      },
      {
        gameName: "gwalior",
        result: 31,
        resultDate: "15-08-2025",
        createdAt: "2025-08-15T09:09:04.860Z"
      },
      {
        gameName: "gwalior",
        result: 27,
        resultDate: "16-08-2025",
        createdAt: "2025-08-16T09:07:54.038Z"
      },
      {
        gameName: "gwalior",
        result: 8,
        resultDate: "17-08-2025",
        createdAt: "2025-08-17T09:09:26.785Z"
      },
      {
        gameName: "gwalior",
        result: 43,
        resultDate: "18-08-2025",
        createdAt: "2025-08-18T09:08:41.885Z"
      },
      {
        gameName: "gwalior",
        result: 29,
        resultDate: "19-08-2025",
        createdAt: "2025-08-19T09:10:48.245Z"
      },
      {
        gameName: "gwalior",
        result: 29,
        resultDate: "19-08-2025",
        createdAt: "2025-08-19T09:10:48.245Z"
      },
      {
        gameName: "gwalior",
        result: 29,
        resultDate: "19-08-2025",
        createdAt: "2025-08-19T09:10:48.245Z"
      },
      {
        gameName: "gwalior",
        result: 29,
        resultDate: "19-08-2025",
        createdAt: "2025-08-19T09:10:48.267Z"
      },
      {
        gameName: "gwalior",
        result: 95,
        resultDate: "20-08-2025",
        createdAt: "2025-08-20T09:11:03.323Z"
      },
      {
        gameName: "gwalior",
        result: 6,
        resultDate: "21-08-2025",
        createdAt: "2025-08-21T09:09:20.832Z"
      },
      {
        gameName: "gwalior",
        result: 54,
        resultDate: "22-08-2025",
        createdAt: "2025-08-22T09:09:53.779Z"
      },
      {
        gameName: "gwalior",
        result: 46,
        resultDate: "23-08-2025",
        createdAt: "2025-08-23T09:07:52.569Z"
      },
      {
        gameName: "gwalior",
        result: 27,
        resultDate: "24-08-2025",
        createdAt: "2025-08-24T09:07:42.293Z"
      },
      {
        gameName: "gwalior",
        result: 38,
        resultDate: "25-08-2025",
        createdAt: "2025-08-25T09:07:30.805Z"
      },
      {
        gameName: "gwalior",
        result: 34,
        resultDate: "26-08-2025",
        createdAt: "2025-08-26T09:06:49.261Z"
      },
      {
        gameName: "gwalior",
        result: 12,
        resultDate: "27-08-2025",
        createdAt: "2025-08-27T09:10:43.501Z"
      },
      {
        gameName: "gwalior",
        result: 98,
        resultDate: "28-08-2025",
        createdAt: "2025-08-28T09:07:35.687Z"
      },
      {
        gameName: "gwalior",
        result: 65,
        resultDate: "29-08-2025",
        createdAt: "2025-08-29T09:08:48.834Z"
      },
      {
        gameName: "gwalior",
        result: 49,
        resultDate: "30-08-2025",
        createdAt: "2025-08-30T09:09:12.462Z"
      },
      {
        gameName: "gwalior",
        result: 86,
        resultDate: "01-09-2025",
        createdAt: "2025-09-01T09:07:46.191Z"
      },
      {
        gameName: "gwalior",
        result: 74,
        resultDate: "02-09-2025",
        createdAt: "2025-09-02T09:07:02.004Z"
      },
      {
        gameName: "gwalior",
        result: 4,
        resultDate: "03-09-2025",
        createdAt: "2025-09-03T09:06:49.404Z"
      },
      {
        gameName: "gwalior",
        result: 68,
        resultDate: "04-09-2025",
        createdAt: "2025-09-04T09:06:09.362Z"
      },
      {
        gameName: "gwalior",
        result: 78,
        resultDate: "05-09-2025",
        createdAt: "2025-09-05T09:08:34.592Z"
      },
      {
        gameName: "gwalior",
        result: 67,
        resultDate: "06-09-2025",
        createdAt: "2025-09-06T09:07:27.857Z"
      },
      {
        gameName: "gwalior",
        result: 54,
        resultDate: "07-09-2025",
        createdAt: "2025-09-07T09:08:56.112Z"
      },
      {
        gameName: "gwalior",
        result: 70,
        resultDate: "08-09-2025",
        createdAt: "2025-09-08T09:10:10.615Z"
      },
      {
        gameName: "gwalior",
        result: 69,
        resultDate: "09-09-2025",
        createdAt: "2025-09-09T09:11:15.893Z"
      },
      {
        gameName: "gwalior",
        result: 45,
        resultDate: "10-09-2025",
        createdAt: "2025-09-10T09:08:24.338Z"
      },
      {
        gameName: "gwalior",
        result: 94,
        resultDate: "11-09-2025",
        createdAt: "2025-09-11T09:09:46.573Z"
      },
      {
        gameName: "gwalior",
        result: 41,
        resultDate: "12-09-2025",
        createdAt: "2025-09-12T09:09:49.261Z"
      },
      {
        gameName: "gwalior",
        result: 77,
        resultDate: "13-09-2025",
        createdAt: "2025-09-13T09:12:26.150Z"
      },
      {
        gameName: "gwalior",
        result: 96,
        resultDate: "14-09-2025",
        createdAt: "2025-09-14T09:10:02.905Z"
      },
      {
        gameName: "gwalior",
        result: 5,
        resultDate: "15-09-2025",
        createdAt: "2025-09-15T09:11:57.096Z"
      },
      {
        gameName: "gwalior",
        result: 22,
        resultDate: "16-09-2025",
        createdAt: "2025-09-16T09:07:41.451Z"
      },
      {
        gameName: "gwalior",
        result: 52,
        resultDate: "17-09-2025",
        createdAt: "2025-09-17T09:09:07.322Z"
      },
      {
        gameName: "gwalior",
        result: 92,
        resultDate: "18-09-2025",
        createdAt: "2025-09-18T09:05:35.652Z"
      },
      {
        gameName: "gwalior",
        result: 3,
        resultDate: "19-09-2025",
        createdAt: "2025-09-19T09:08:24.225Z"
      },
      {
        gameName: "gwalior",
        result: 11,
        resultDate: "20-09-2025",
        createdAt: "2025-09-20T09:10:35.875Z"
      },
      {
        gameName: "gwalior",
        result: 81,
        resultDate: "21-09-2025",
        createdAt: "2025-09-21T09:08:32.941Z"
      },
      {
        gameName: "gwalior",
        result: 34,
        resultDate: "22-09-2025",
        createdAt: "2025-09-22T09:10:54.262Z"
      },
      {
        gameName: "gwalior",
        result: 46,
        resultDate: "23-09-2025",
        createdAt: "2025-09-23T09:09:40.828Z"
      },
      {
        gameName: "gwalior",
        result: 61,
        resultDate: "24-09-2025",
        createdAt: "2025-09-24T09:08:03.492Z"
      },
      {
        gameName: "gwalior",
        result: 21,
        resultDate: "25-09-2025",
        createdAt: "2025-09-25T09:09:23.056Z"
      },
      {
        gameName: "gwalior",
        result: 27,
        resultDate: "26-09-2025",
        createdAt: "2025-09-26T09:07:03.257Z"
      },
      {
        gameName: "gwalior",
        result: 91,
        resultDate: "27-09-2025",
        createdAt: "2025-09-27T09:08:56.617Z"
      },
      {
        gameName: "gwalior",
        result: 92,
        resultDate: "28-09-2025",
        createdAt: "2025-09-28T09:08:28.624Z"
      },
      {
        gameName: "gwalior",
        result: 15,
        resultDate: "29-09-2025",
        createdAt: "2025-09-29T09:09:33.996Z"
      },
      {
        gameName: "gwalior",
        result: 14,
        resultDate: "01-10-2025",
        createdAt: "2025-10-01T09:07:23.808Z"
      },
      {
        gameName: "gwalior",
        result: 74,
        resultDate: "02-10-2025",
        createdAt: "2025-10-02T09:07:45.274Z"
      },
      {
        gameName: "gwalior",
        result: 96,
        resultDate: "03-10-2025",
        createdAt: "2025-10-03T09:07:22.176Z"
      },
      {
        gameName: "gwalior",
        result: 11,
        resultDate: "04-10-2025",
        createdAt: "2025-10-04T09:09:17.452Z"
      },
      {
        gameName: "gwalior",
        result: 3,
        resultDate: "05-10-2025",
        createdAt: "2025-10-05T09:09:04.861Z"
      },
      {
        gameName: "gwalior",
        result: 21,
        resultDate: "06-10-2025",
        createdAt: "2025-10-06T09:09:45.654Z"
      },
      {
        gameName: "gwalior",
        result: 40,
        resultDate: "07-10-2025",
        createdAt: "2025-10-07T09:12:25.333Z"
      },
      {
        gameName: "gwalior",
        result: 37,
        resultDate: "08-10-2025",
        createdAt: "2025-10-08T09:11:01.163Z"
      },
      {
        gameName: "gwalior",
        result: 24,
        resultDate: "09-10-2025",
        createdAt: "2025-10-09T09:12:27.084Z"
      },
      {
        gameName: "gwalior",
        result: 35,
        resultDate: "10-10-2025",
        createdAt: "2025-10-10T09:09:12.017Z"
      },
      {
        gameName: "gwalior",
        result: 48,
        resultDate: "11-10-2025",
        createdAt: "2025-10-11T09:08:38.612Z"
      },
      {
        gameName: "gwalior",
        result: 16,
        resultDate: "12-10-2025",
        createdAt: "2025-10-12T09:13:57.642Z"
      },
      {
        gameName: "gwalior",
        result: 18,
        resultDate: "13-10-2025",
        createdAt: "2025-10-13T09:09:17.342Z"
      },
      {
        gameName: "gwalior",
        result: 24,
        resultDate: "14-10-2025",
        createdAt: "2025-10-14T09:08:29.388Z"
      },
      {
        gameName: "gwalior",
        result: 98,
        resultDate: "15-10-2025",
        createdAt: "2025-10-15T09:07:46.822Z"
      },
      {
        gameName: "gwalior",
        result: 38,
        resultDate: "16-10-2025",
        createdAt: "2025-10-16T09:08:00.522Z"
      },
      {
        gameName: "gwalior",
        result: 19,
        resultDate: "17-10-2025",
        createdAt: "2025-10-17T09:09:33.057Z"
      },
      {
        gameName: "gwalior",
        result: 76,
        resultDate: "18-10-2025",
        createdAt: "2025-10-18T09:07:14.658Z"
      },
      {
        gameName: "gwalior",
        result: 36,
        resultDate: "19-10-2025",
        createdAt: "2025-10-19T09:09:14.148Z"
      },
      {
        gameName: "gwalior",
        result: 22,
        resultDate: "20-10-2025",
        createdAt: "2025-10-20T13:44:48.927Z"
      }
    ],
    page: {
      _id: "657d612add5746f86aad47fd",
      page: "gwalior",
      metaTitle: "Gwalior Satta Result: Beyond Luck – Analyzing Satta Patterns.",
      metaDescription: "Unlock the secrets of Satta success in GWALIOR SATTA BAZAR, where every move is a strategic choice. Witness real-time updates on your Satta journey with GWALIOR SATTA RESULT.",
      metaKeywords: "gwalior satta ,gwalior satta king 2022, gwalior satta online , gwalior satta fast ,  gwalior satta king , gwalior satta chart , gwalior satta king , today gwalior satta result 2024 , gali satta",
      content: "-",
      indexPage: true,
      slug: "gwalior",
      createdAt: "2023-12-16T08:34:50.786Z",
      updatedAt: "2024-12-17T04:25:53.215Z",
      __v: 0,
      faqHeading: "",
      faqs: [],
      redirectUrl: ""
    }
  },
  __N_SSG: true
}

// Convert DD-MM-YYYY to DD/MM/YYYY format
const convertDateFormat = (dateStr: string): string => {
  return dateStr.replace(/-/g, '/')
}

async function seedGwaliorData() {
  try {
    const db = await getDatabase()
    const resultsCollection = db.collection(COLLECTIONS.RESULTS)
    const pagesCollection = db.collection(COLLECTIONS.PAGES)

    const gameName = "GWALIOR"
    const results = gwaliorPageData.pageProps.data

    // Sort results by date and remove duplicates (keep the last one for each date)
    const uniqueResults = new Map<string, typeof results[0]>()
    for (const item of results) {
      const dateKey = item.resultDate
      if (!uniqueResults.has(dateKey) || new Date(item.createdAt) > new Date(uniqueResults.get(dateKey)!.createdAt)) {
        uniqueResults.set(dateKey, item)
      }
    }
    const sortedResults = Array.from(uniqueResults.values()).sort((a, b) => {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    })

    // Get the latest result from database for initial yesterday calculation
    const latestResult = await resultsCollection
      .find({ game: gameName })
      .sort({ createdAt: -1 })
      .limit(1)
      .next()

    let previousResult = latestResult?.todayResult || null

    // Seed results data
    console.log(`📊 Seeding ${sortedResults.length} unique Gwalior results (${results.length} total entries, duplicates removed)...`)
    
    for (const item of sortedResults) {
      const displayDate = convertDateFormat(item.resultDate)
      const createdAt = new Date(item.createdAt)
      
      // Get yesterday's result (previous entry in sorted order)
      const yesterdayResult = previousResult || "N/A"
      const todayResult = item.result.toString().padStart(2, '0')
      
      // Update previous result for next iteration
      previousResult = todayResult

      await resultsCollection.updateOne(
        { 
          game: gameName, 
          date: displayDate 
        },
        {
          $set: {
            game: gameName,
            yesterdayResult,
            todayResult,
            time: 'N/A',
            date: displayDate,
            status: 'Published',
            updatedAt: new Date(),
          },
          $setOnInsert: {
            createdAt,
          },
        },
        { upsert: true }
      )
    }

    console.log('✅ Gwalior results seeded successfully')

    // Seed page metadata
    const pageData = gwaliorPageData.pageProps.page
    console.log('📄 Seeding page metadata...')

    await pagesCollection.updateOne(
      { slug: pageData.slug },
      {
        $set: {
          page: pageData.page,
          metaTitle: pageData.metaTitle,
          metaDescription: pageData.metaDescription,
          metaKeywords: pageData.metaKeywords,
          content: pageData.content,
          indexPage: pageData.indexPage,
          slug: pageData.slug,
          faqHeading: pageData.faqHeading || "",
          faqs: pageData.faqs || [],
          redirectUrl: pageData.redirectUrl || "",
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(pageData.createdAt),
        },
      },
      { upsert: true }
    )

    console.log('✅ Page metadata seeded successfully')
    console.log('🎉 Gwalior data seeding completed!')

  } catch (error) {
    console.error('❌ Error seeding Gwalior data:', error)
    throw error
  }
}

seedGwaliorData()
  .then(() => {
    console.log('✅ Done!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Failed to seed Gwalior data:', error)
    process.exit(1)
  })

